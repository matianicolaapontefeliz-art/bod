// Bod para escritorio: abre el chat de Bod de Empanadas Real en su propia ventana, con aspecto de terminal.
// Usa el motor de Edge que ya trae Windows (WebView2): el programa pesa poco y no hace falta instalar un navegador.
// El cerebro de Bod (lo que entiende, anota y aprende) vive en la app web; aquí solo se le da otra cara.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Bod")]
[assembly: System.Reflection.AssemblyProduct("Bod - Empanadas Real")]
[assembly: System.Reflection.AssemblyDescription("Bod, el asistente de Empanadas Real")]
[assembly: System.Reflection.AssemblyVersion("1.0.0.0")]

namespace Bod
{
    static class Programa
    {
        [STAThread]
        static void Main()
        {
            bool primero;
            using (var unico = new Mutex(true, "Bod-EmpanadasReal-una-sola-ventana", out primero))
            {
                if (!primero) { TraerAlFrente(); return; }
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new Ventana());
            }
        }

        [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
        [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int c);
        static void TraerAlFrente()
        {
            foreach (var p in Process.GetProcessesByName("Bod"))
                if (p.Id != Process.GetCurrentProcess().Id && p.MainWindowHandle != IntPtr.Zero) { ShowWindow(p.MainWindowHandle, 9); SetForegroundWindow(p.MainWindowHandle); }
        }
    }

    class Ventana : Form
    {
        const string APP = "https://matianicolaapontefeliz-art.github.io/empanadas-real/index.html";
        readonly string urlBod;
        readonly WebView2 web = new WebView2();
        readonly System.Windows.Forms.Timer reintento = new System.Windows.Forms.Timer();

        public Ventana()
        {
            // Para probar con una copia local:  set BOD_URL=http://localhost:8765/index.html
            string baseUrl = Environment.GetEnvironmentVariable("BOD_URL");
            urlBod = (string.IsNullOrEmpty(baseUrl) ? APP : baseUrl) + "?solo=bod";

            Text = "Bod";
            BackColor = Color.FromArgb(12, 12, 12);
            ClientSize = new Size(920, 640);
            MinimumSize = new Size(440, 340);
            StartPosition = FormStartPosition.CenterScreen;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            web.Dock = DockStyle.Fill;
            web.DefaultBackgroundColor = Color.FromArgb(12, 12, 12);
            Controls.Add(web);

            reintento.Interval = 5000;
            reintento.Tick += (s, e) => { reintento.Stop(); web.CoreWebView2.Navigate(urlBod); };

            Load += async (s, e) =>
            {
                try
                {
                    string datos = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Bod", "datos");
                    var entorno = await CoreWebView2Environment.CreateAsync(null, datos);
                    await web.EnsureCoreWebView2Async(entorno);
                    await Preparar(web.CoreWebView2);
                    web.CoreWebView2.Navigate(urlBod);
                }
                catch (Exception ex)
                {
                    MessageBox.Show("Bod no pudo abrir el motor de Edge (WebView2).\n\n" + ex.Message, "Bod", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    Close();
                }
            };
        }

        static string Leer(string archivo)
        {
            string ruta = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, archivo);
            return File.Exists(ruta) ? File.ReadAllText(ruta) : "";
        }

        static string ComoTextoJs(string s)
        {
            var b = new System.Text.StringBuilder("\"");
            foreach (char c in s)
            {
                if (c == '\\') b.Append("\\\\"); else if (c == '"') b.Append("\\\"");
                else if (c == '\n') b.Append("\\n"); else if (c == '\r') { }
                else if (c == '<') b.Append("\\u003c"); else if (c < ' ' || c == '\u2028' || c == '\u2029') b.Append("\\u" + ((int)c).ToString("x4"));
                else b.Append(c);
            }
            return b.Append('"').ToString();
        }

        async System.Threading.Tasks.Task Preparar(CoreWebView2 w)
        {
            w.Settings.IsStatusBarEnabled = false;
            w.Settings.IsZoomControlEnabled = true;

            // La cara de terminal (terminal.css) y los comandos (terminal.js), en cada página que se abra
            string estilo = ComoTextoJs(Leer("terminal.css"));
            // Se ejecuta antes de que exista la página: espera a que haya <html> para ponerle el estilo
            string poner = "(function(){var css=" + estilo + ";function p(){var r=document.documentElement;if(!r){setTimeout(p,0);return;}" +
                           "r.classList.add('bod-term','solo-bod');if(document.getElementById('bod-term-css'))return;var s=document.createElement('style');s.id='bod-term-css';s.textContent=css;(document.head||r).appendChild(s);}" +
                           "p();document.addEventListener('DOMContentLoaded',p);})();";
            await w.AddScriptToExecuteOnDocumentCreatedAsync(poner);
            string comandos = Leer("terminal.js");
            await w.AddScriptToExecuteOnDocumentCreatedAsync("document.addEventListener('DOMContentLoaded',function(){" + comandos + "});");

            // El título siempre dice Bod; /salir cierra la ventana
            w.WindowCloseRequested += (s, e) => Close();

            // Las otras secciones de la app y cualquier enlace se abren en el navegador normal
            w.NewWindowRequested += (s, e) => { e.Handled = true; Abrir(e.Uri); };
            w.NavigationStarting += (s, e) =>
            {
                if (e.Uri.StartsWith("data:") || e.Uri.StartsWith("about:")) return;
                if (!MismoSitio(e.Uri)) { e.Cancel = true; Abrir(e.Uri); }
            };

            // Sin internet: aviso con la misma cara de terminal y se vuelve a intentar solo
            w.NavigationCompleted += (s, e) =>
            {
                if (e.IsSuccess || e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
                w.NavigateToString("<body style=\"background:#0c0c0c;color:#d4d4d4;font:15px Consolas,monospace;padding:24px\">" +
                    "<p>bod&gt; No me pude conectar (" + e.WebErrorStatus + ").</p><p>bod&gt; Revisa el internet. Vuelvo a intentar en 5 segundos...</p></body>");
                reintento.Start();
            };

            // Permisos: solo el micrófono (por si se usa la voz) y copiar
            w.PermissionRequested += (s, e) =>
            {
                e.State = (e.PermissionKind == CoreWebView2PermissionKind.Microphone || e.PermissionKind == CoreWebView2PermissionKind.ClipboardRead)
                    ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny;
            };
        }

        bool MismoSitio(string url)
        {
            Uri a, b;
            return Uri.TryCreate(url, UriKind.Absolute, out a) && Uri.TryCreate(urlBod, UriKind.Absolute, out b)
                && a.Scheme == b.Scheme && a.Host == b.Host && a.Port == b.Port;
        }

        static void Abrir(string url)
        {
            if (url.StartsWith("http://") || url.StartsWith("https://"))
                try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch { }
        }
    }
}
