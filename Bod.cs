// Asistente Bod para escritorio: una ventana con su chat estilo terminal.
// Usa el motor de Edge que ya trae Windows (WebView2): el programa pesa poco y no hace falta instalar nada.
// El chat (chat.html) va junto al programa; el cerebro y la memoria de Bod están en su servidor de Cloudflare.
// La dirección del servidor y la clave se leen de %LOCALAPPDATA%\Bod\config.json (nunca van en el código).
// Bod puede crear archivos solo, pero ÚNICAMENTE dentro de Documentos\Proyectos de Bod, y nunca programas (.exe, .bat, .ps1…).
using System;
using System.Collections;
using System.Collections.Generic;
using System.Text;
using System.Web.Script.Serialization;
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
// La versión (AssemblyVersion) la escribe construir.ps1 leyendo version.json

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
        readonly string carpeta = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "Proyectos de Bod");
        readonly JavaScriptSerializer js = new JavaScriptSerializer { MaxJsonLength = 64 * 1024 * 1024 };
        // Tipos de archivo que Bod nunca puede crear: los que se ejecutan con doble clic
        static readonly HashSet<string> PROHIBIDAS = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
            ".exe", ".dll", ".bat", ".cmd", ".com", ".scr", ".pif", ".vbs", ".vbe", ".wsf", ".wsh", ".hta", ".lnk", ".url",
            ".msi", ".msp", ".reg", ".ps1", ".psm1", ".psd1", ".cpl", ".jar", ".sys", ".inf", ".scf", ".appref-ms", ".application" };
        // Lo que se abre directo para verlo; lo demás se muestra en el Explorador
        static readonly HashSet<string> PARA_VER = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
            ".html", ".htm", ".md", ".txt", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf", ".csv" };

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
            await w.AddScriptToExecuteOnDocumentCreatedAsync("if (location.hostname === '" + SITIO + "') { window.BOD_CONFIG = " + config + "; window.BOD_CARPETA = " + js.Serialize(carpeta) + "; }");

            // Mensajes del chat: guardar archivos en su carpeta o abrirlos
            w.WebMessageReceived += (s, e) =>
            {
                if (!e.Source.StartsWith("https://" + SITIO + "/")) return;
                Dictionary<string, object> m;
                try { m = js.Deserialize<Dictionary<string, object>>(e.WebMessageAsJson); } catch { return; }
                var resp = new Dictionary<string, object>();
                resp["id"] = m.ContainsKey("id") ? m["id"] : null;
                try
                {
                    string tipo = m.ContainsKey("tipo") ? m["tipo"] as string : "";
                    if (tipo == "guardar") { resp["archivos"] = Guardar(m.ContainsKey("archivos") ? m["archivos"] as IEnumerable : null); resp["ok"] = true; }
                    else if (tipo == "abrir") { AbrirEnCarpeta(m.ContainsKey("ruta") ? m["ruta"] as string : ""); resp["ok"] = true; }
                    else { resp["ok"] = false; resp["error"] = "No sé hacer eso."; }
                }
                catch (Exception ex) { resp["ok"] = false; resp["error"] = ex.Message; }
                w.PostWebMessageAsJson(js.Serialize(resp));
            };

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

        // Convierte «proyecto/index.html» en una ruta real, y se asegura de que quede DENTRO de la carpeta de Bod
        string RutaSegura(string rel)
        {
            rel = (rel ?? "").Trim().Replace('/', '\\').TrimStart('\\');
            if (rel.Contains(":") || rel.Contains("\\\\")) throw new Exception("ruta no permitida");
            string raiz = Path.GetFullPath(carpeta).TrimEnd('\\') + "\\";
            string full = Path.GetFullPath(Path.Combine(raiz, rel));
            if (!full.StartsWith(raiz, StringComparison.OrdinalIgnoreCase) && full + "\\" != raiz) throw new Exception("solo puedo usar mi carpeta");
            return full;
        }

        List<Dictionary<string, object>> Guardar(IEnumerable archivos)
        {
            var hechos = new List<Dictionary<string, object>>();
            if (archivos == null) return hechos;
            foreach (object o in archivos)
            {
                var a = o as Dictionary<string, object>; if (a == null) continue;
                var r = new Dictionary<string, object>();
                string rel = a.ContainsKey("ruta") ? a["ruta"] as string : "";
                string contenido = a.ContainsKey("contenido") ? a["contenido"] as string : null;
                r["ruta"] = rel;
                try
                {
                    if (hechos.Count >= 60) throw new Exception("demasiados archivos de una vez");
                    if (contenido == null || contenido.Length > 3000000) throw new Exception("contenido vacío o muy grande");
                    string full = RutaSegura(rel);
                    if (string.IsNullOrEmpty(rel) || rel.EndsWith("/") || PROHIBIDAS.Contains(Path.GetExtension(full))) throw new Exception("no puedo crear ese tipo de archivo");
                    r["nuevo"] = !File.Exists(full);
                    Directory.CreateDirectory(Path.GetDirectoryName(full));
                    File.WriteAllText(full, contenido, new UTF8Encoding(false));
                    r["ok"] = true;
                }
                catch (Exception ex) { r["ok"] = false; r["error"] = ex.Message; }
                hechos.Add(r);
            }
            return hechos;
        }

        void AbrirEnCarpeta(string rel)
        {
            Directory.CreateDirectory(carpeta);
            string full = RutaSegura(rel);
            if (Directory.Exists(full)) { Process.Start("explorer.exe", "\"" + full + "\""); return; }
            if (!File.Exists(full)) throw new Exception("no existe");
            if (PARA_VER.Contains(Path.GetExtension(full))) Process.Start(new ProcessStartInfo(full) { UseShellExecute = true });
            else Process.Start("explorer.exe", "/select,\"" + full + "\"");
        }

        static void Abrir(string url)
        {
            if (url.StartsWith("http://") || url.StartsWith("https://"))
                try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch { }
        }
    }
}
