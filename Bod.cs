// Asistente Bod para escritorio: una ventana con su chat estilo terminal.
// Usa el motor de Edge que ya trae Windows (WebView2): el programa pesa poco y no hace falta instalar nada.
// El chat (chat.html) va junto al programa; el cerebro y la memoria de Bod están en su servidor de Cloudflare.
// La dirección del servidor y la clave se leen de %LOCALAPPDATA%\Bod\config.json (nunca van en el código).
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Asistente Bod")]
[assembly: System.Reflection.AssemblyProduct("Asistente Bod")]
[assembly: System.Reflection.AssemblyDescription("Asistente Bod: aprende contigo cada día")]
[assembly: System.Reflection.AssemblyVersion("2.0.0.0")]

namespace Bod
{
    static class Programa
    {
        [STAThread]
        static void Main()
        {
            bool primero;
            using (var unico = new Mutex(true, "AsistenteBod-una-sola-ventana", out primero))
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
        const string SITIO = "bod.local";
        const string URL_CHAT = "https://bod.local/chat.html";
        readonly WebView2 web = new WebView2();

        public Ventana()
        {
            Text = "Asistente Bod";
            BackColor = Color.FromArgb(12, 12, 12);
            ClientSize = new Size(940, 660);
            MinimumSize = new Size(460, 340);
            StartPosition = FormStartPosition.CenterScreen;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            web.Dock = DockStyle.Fill;
            web.DefaultBackgroundColor = Color.FromArgb(12, 12, 12);
            Controls.Add(web);

            Load += async (s, e) =>
            {
                try
                {
                    string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                    var entorno = await CoreWebView2Environment.CreateAsync(null, Path.Combine(local, "Bod", "datos"));
                    await web.EnsureCoreWebView2Async(entorno);
                    await Preparar(web.CoreWebView2, Path.Combine(local, "Bod", "config.json"));
                    web.CoreWebView2.Navigate(URL_CHAT);
                }
                catch (Exception ex)
                {
                    MessageBox.Show("Bod no pudo abrir el motor de Edge (WebView2).\n\n" + ex.Message, "Asistente Bod", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    Close();
                }
            };
        }

        async System.Threading.Tasks.Task Preparar(CoreWebView2 w, string rutaConfig)
        {
            w.Settings.IsStatusBarEnabled = false;
            w.Settings.IsZoomControlEnabled = true;
            w.Settings.AreDefaultContextMenusEnabled = true;

            // chat.html y sus archivos se sirven desde la carpeta del programa, como si fuera https://bod.local/
            w.SetVirtualHostNameToFolderMapping(SITIO, AppDomain.CurrentDomain.BaseDirectory, CoreWebView2HostResourceAccessKind.DenyCors);

            // La configuración (servidor y clave) se le pasa al chat antes de que cargue
            string config = File.Exists(rutaConfig) ? File.ReadAllText(rutaConfig).Trim() : "{}";
            if (!config.StartsWith("{")) config = "{}";
            await w.AddScriptToExecuteOnDocumentCreatedAsync("if (location.hostname === '" + SITIO + "') window.BOD_CONFIG = " + config + ";");

            // /salir cierra la ventana
            w.WindowCloseRequested += (s, e) => Close();

            // Los enlaces de las respuestas se abren en el navegador normal
            w.NewWindowRequested += (s, e) => { e.Handled = true; Abrir(e.Uri); };
            w.NavigationStarting += (s, e) =>
            {
                Uri u;
                if (Uri.TryCreate(e.Uri, UriKind.Absolute, out u) && (u.Host == SITIO || u.Scheme == "data" || u.Scheme == "about" || u.Scheme == "blob")) return;
                e.Cancel = true; Abrir(e.Uri);
            };
            // Descargas (/exportar): a la carpeta Descargas sin preguntar
            w.DownloadStarting += (s, e) => { e.Handled = false; };
        }

        static void Abrir(string url)
        {
            if (url.StartsWith("http://") || url.StartsWith("https://"))
                try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch { }
        }
    }
}
