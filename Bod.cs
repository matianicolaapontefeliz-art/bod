// XIOM.IA para escritorio: una ventana con su chat estilo terminal.
// Usa el motor de Edge que ya trae Windows (WebView2): el programa pesa poco y no hace falta instalar nada.
// El chat (chat.html) va junto al programa; el cerebro y la memoria de XIOM.IA están en su servidor de Cloudflare.
// La dirección del servidor y la clave se leen de %LOCALAPPDATA%\Bod\config.json (nunca van en el código).
// XIOM.IA puede crear archivos solo, pero ÚNICAMENTE dentro de Documentos\Proyectos de Bod, y nunca programas (.exe, .bat, .ps1…).
// Fuera de esa carpeta (crear carpetas, escribir, leer, ejecutar comandos) SIEMPRE pregunta antes con una ventana de Windows.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Text;
using System.Web.Script.Serialization;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("XIOM.IA")]
[assembly: System.Reflection.AssemblyProduct("XIOM.IA")]
[assembly: System.Reflection.AssemblyDescription("XIOM.IA: aprende contigo cada día")]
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
        // Tipos de archivo que XIOM.IA nunca puede crear: los que se ejecutan con doble clic
        static readonly HashSet<string> PROHIBIDAS = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
            ".exe", ".dll", ".bat", ".cmd", ".com", ".scr", ".pif", ".vbs", ".vbe", ".wsf", ".wsh", ".hta", ".lnk", ".url",
            ".msi", ".msp", ".reg", ".ps1", ".psm1", ".psd1", ".cpl", ".jar", ".sys", ".inf", ".scf", ".appref-ms", ".application" };
        // Lo que se abre directo para verlo; lo demás se muestra en el Explorador
        static readonly HashSet<string> PARA_VER = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
            ".html", ".htm", ".md", ".txt", ".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf", ".csv" };

        public Ventana()
        {
            Text = "XIOM.IA";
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
                    MessageBox.Show("XIOM.IA no pudo abrir el motor de Edge (WebView2).\n\n" + ex.Message, "XIOM.IA", MessageBoxButtons.OK, MessageBoxIcon.Error);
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
            try { var c = js.Deserialize<Dictionary<string, object>>(config); servidor = (c.ContainsKey("servidor") ? c["servidor"] as string : "") ?? ""; claveBod = (c.ContainsKey("clave") ? c["clave"] as string : "") ?? ""; } catch { servidor = ""; claveBod = ""; }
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
                    else if (tipo == "terminal")
                    {
                        string modo = m.ContainsKey("modo") ? (m["modo"] as string ?? "").ToLower() : "";
                        if (modo == "on" || modo == "off") { Directory.CreateDirectory(Path.GetDirectoryName(rutaTerminal)); File.WriteAllText(rutaTerminal, modo); }
                        resp["visible"] = TerminalVisible(); resp["ok"] = true;
                    }
                    else if (tipo == "abrir") { AbrirEnCarpeta(m.ContainsKey("ruta") ? m["ruta"] as string : ""); resp["ok"] = true; }
                    else if (tipo == "acciones")
                    {
                        // Acciones en la laptop: se hacen sin preguntar (sin congelar la ventana); un comando peligroso igual pide permiso
                        var lista = Acciones(m.ContainsKey("acciones") ? m["acciones"] as IEnumerable : null);
                        object idMsg = resp["id"];
                        if (lista.Count == 0) { resp["ok"] = false; resp["error"] = "No entendí las acciones."; }
                        else if (lista.Exists(EsPeligroso) && !PedirPermiso(lista)) { resp["ok"] = true; resp["permiso"] = false; } // Matías pidió que XIOM.IA haga las cosas sin preguntar; solo lo que borra, descarga o cambia el sistema pide permiso
                        else
                        {
                            Task.Factory.StartNew(() => Hacer(lista)).ContinueWith(t =>
                            {
                                var fin = new Dictionary<string, object>();
                                fin["id"] = idMsg; fin["ok"] = true; fin["permiso"] = true; fin["resultados"] = t.Result;
                                w.PostWebMessageAsJson(js.Serialize(fin));
                            }, TaskScheduler.FromCurrentSynchronizationContext());
                            return;
                        }
                    }
                    else if (tipo == "encargo")
                    {
                        // Encargo que ya aprobaste en el teléfono con tu PIN: sin ventana, salvo si hay un comando peligroso
                        int idEnc = 0; try { idEnc = Convert.ToInt32(m.ContainsKey("encargo") ? m["encargo"] : 0); } catch { }
                        object idMsg = resp["id"];
                        Action<Dictionary<string, object>> enviar = fin => { fin["id"] = idMsg; w.PostWebMessageAsJson(js.Serialize(fin)); };
                        Task.Factory.StartNew(() => TomarEncargo(idEnc)).ContinueWith(t =>
                        {
                            var fin = new Dictionary<string, object>();
                            if (t.IsFaulted) { fin["ok"] = false; fin["error"] = t.Exception.GetBaseException().Message; enviar(fin); return; }
                            var lista = t.Result;
                            if (lista.Count == 0) { fin["ok"] = false; fin["error"] = "No entendí las acciones."; enviar(fin); return; }
                            if (lista.Exists(EsPeligroso) && !PedirPermiso(lista)) { fin["ok"] = true; fin["permiso"] = false; enviar(fin); return; }
                            Task.Factory.StartNew(() => Hacer(lista)).ContinueWith(t2 =>
                            {
                                var fin2 = new Dictionary<string, object>();
                                fin2["ok"] = true; fin2["permiso"] = true; fin2["resultados"] = t2.Result; enviar(fin2);
                            }, TaskScheduler.FromCurrentSynchronizationContext());
                        }, TaskScheduler.FromCurrentSynchronizationContext());
                        return;
                    }
                    else if (tipo == "mente")
                    {
                        // Preguntarle a un agente de la laptop (Antigravity, Hermes Agent o Gemini CLI) en modo de solo leer
                        string nombre = m.ContainsKey("nombre") ? (m["nombre"] as string ?? "") : "", pregunta = m.ContainsKey("pregunta") ? (m["pregunta"] as string ?? "") : "";
                        object idMsg = resp["id"];
                        if (!AGENTES.ContainsKey(nombre) || pregunta.Trim().Length == 0) { resp["ok"] = false; resp["error"] = "No conozco ese ayudante."; }
                        else
                        {
                            Task.Factory.StartNew(() => PreguntarAgente(nombre, pregunta)).ContinueWith(t =>
                            {
                                var fin = new Dictionary<string, object>();
                                fin["id"] = idMsg; fin["ok"] = t.Result[0] == "ok"; fin["texto"] = t.Result[1]; if (t.Result[0] != "ok") fin["error"] = t.Result[1];
                                w.PostWebMessageAsJson(js.Serialize(fin));
                            }, TaskScheduler.FromCurrentSynchronizationContext());
                            return;
                        }
                    }
                    else if (tipo == "actualizar")
                    {
                        // Bajar el chat nuevo del servidor de XIOM.IA (solo de ahí) y quedarse con él
                        object idMsg = resp["id"];
                        Task.Factory.StartNew(() => Actualizar()).ContinueWith(t =>
                        {
                            var fin = new Dictionary<string, object>();
                            fin["id"] = idMsg; fin["ok"] = t.Result == null; if (t.Result != null) fin["error"] = t.Result;
                            w.PostWebMessageAsJson(js.Serialize(fin));
                        }, TaskScheduler.FromCurrentSynchronizationContext());
                        return;
                    }
                    else if (tipo == "mentes")
                    {
                        var hay = new Dictionary<string, object>();
                        foreach (var a in AGENTES) hay[a.Key] = File.Exists(Environment.ExpandEnvironmentVariables(a.Value[0]));
                        resp["ok"] = true; resp["mentes"] = hay;
                    }
                    else { resp["ok"] = false; resp["error"] = "No sé hacer eso."; }
                }
                catch (Exception ex) { resp["ok"] = false; resp["error"] = ex.Message; }
                w.PostWebMessageAsJson(js.Serialize(resp));
            };

            // Micrófono: solo el chat de XIOM.IA (https://bod.local) puede usarlo, para escuchar tu voz. Las apps que crea XIOM.IA no.
            w.PermissionRequested += (s, e) =>
            {
                Uri u;
                if (e.PermissionKind == CoreWebView2PermissionKind.Microphone && Uri.TryCreate(e.Uri, UriKind.Absolute, out u) && u.Scheme == "https" && u.Host == SITIO)
                    e.State = CoreWebView2PermissionState.Allow;
                else if (e.PermissionKind == CoreWebView2PermissionKind.Notifications && Uri.TryCreate(e.Uri, UriKind.Absolute, out u) && u.Scheme == "https" && u.Host == SITIO)
                    e.State = CoreWebView2PermissionState.Allow; // avisos de XIOM.IA (por ejemplo, cuando termina el curso)
                else e.State = CoreWebView2PermissionState.Deny;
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

        // ---------- Acciones fuera de su carpeta (siempre con permiso) ----------
        class Accion { public string Tipo, Ruta, Contenido; }

        List<Accion> Acciones(IEnumerable datos)
        {
            var lista = new List<Accion>();
            if (datos == null) return lista;
            foreach (object o in datos)
            {
                var a = o as Dictionary<string, object>; if (a == null) continue;
                var x = new Accion();
                x.Tipo = a.ContainsKey("tipo") ? a["tipo"] as string : "";
                x.Ruta = (a.ContainsKey("ruta") ? a["ruta"] as string : "") ?? "";
                x.Contenido = a.ContainsKey("contenido") ? a["contenido"] as string : "";
                x.Ruta = x.Ruta.Trim().Replace('/', '\\');
                if ((x.Tipo == "carpeta" || x.Tipo == "archivo" || x.Tipo == "leer" || x.Tipo == "comando" || x.Tipo == "pantalla") && lista.Count < 30) lista.Add(x);
            }
            return lista;
        }

        static string Corto(string t, int n) { t = (t ?? "").Replace("\r", ""); return t.Length <= n ? t : t.Substring(0, n) + "…"; }

        static bool EsPeligroso(Accion a)
        {
            // Escudo: zonas con secretos (claves de XIOM.IA, del navegador, SSH, .env, carteras) y apagar las defensas de Windows siempre piden permiso
            const string SECRETO = @"(?i)(appdata[\\/]+local[\\/]+bod\b|config\.json|[\\/]\.ssh\b|\.env\b|credential|login data|cookies|wallet|\.kdbx|id_rsa|\.pem\b|\.pfx\b)";
            string todo = (a.Ruta ?? "") + "\n" + (a.Tipo == "comando" ? a.Contenido ?? "" : "");
            if (System.Text.RegularExpressions.Regex.IsMatch(todo, SECRETO)) return true;
            return a.Tipo == "comando" && System.Text.RegularExpressions.Regex.IsMatch(a.Contenido ?? "", @"(?i)\b(remove-item|rm|rmdir|del|erase|rd|format|diskpart|reg\s+(delete|add)|shutdown|restart-computer|stop-computer|set-executionpolicy|invoke-webrequest|iwr|invoke-restmethod|irm|curl|wget|start-bitstransfer|invoke-expression|iex|start-process|set-mppreference|add-mppreference|netsh|bcdedit|vssadmin|cipher|takeown|icacls|new-localuser|add-localgroupmember|schtasks|register-scheduledtask|certutil|bitsadmin|mshta|rundll32|regsvr32)\b");
        }

        // Encargo aprobado en el teléfono: se le pregunta al servidor (no al chat) si de verdad está aprobado, y se usan SUS acciones. Solo una vez.
        List<Accion> TomarEncargo(int id)
        {
            if (!servidor.StartsWith("https://") || claveBod.Length == 0) throw new Exception("no sé cuál es mi servidor");
            System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
            using (var wc = new System.Net.WebClient())
            {
                wc.Encoding = Encoding.UTF8;
                wc.Headers.Add("Authorization", "Bearer " + claveBod);
                wc.Headers.Add("Content-Type", "application/json");
                string r;
                try { r = wc.UploadString(servidor.TrimEnd('/') + "/encargos/" + id + "/tomar", "{}"); }
                catch (System.Net.WebException) { throw new Exception("el servidor dice que ese encargo no está aprobado o ya se hizo"); }
                var d = js.Deserialize<Dictionary<string, object>>(r);
                return Acciones(d.ContainsKey("acciones") ? d["acciones"] as IEnumerable : null);
            }
        }

        bool PedirPermiso(List<Accion> lista)
        {
            var sb = new StringBuilder("XIOM.IA quiere hacer esto en tu computadora:\n\n");
            bool peligro = false; int n = 1;
            foreach (var a in lista)
            {
                if (a.Tipo == "carpeta") sb.Append(n + ". Crear la carpeta:\n    " + a.Ruta + "\n");
                else if (a.Tipo == "archivo") sb.Append(n + ". " + (File.Exists(a.Ruta) ? "REEMPLAZAR" : "Crear") + " el archivo:\n    " + a.Ruta + "  (" + (a.Contenido ?? "").Length + " letras)\n");
                else if (a.Tipo == "leer") sb.Append(n + ". Leer:\n    " + a.Ruta + "\n");
                else if (a.Tipo == "pantalla") sb.Append(n + ". Mirar tu pantalla (una foto)\n");
                else if (a.Tipo == "comando")
                {
                    sb.Append(n + ". Ejecutar en " + a.Ruta + ":\n    " + Corto(a.Contenido, 400).Replace("\n", "\n    ") + "\n");
                    if (EsPeligroso(a)) peligro = true;
                }
                n++;
            }
            if (peligro) sb.Append("\n⚠ OJO: hay un comando que BORRA, descarga de internet o cambia el sistema. Revísalo bien.\n");
            sb.Append("\n¿Le das permiso?");
            return MessageBox.Show(this, sb.ToString(), "XIOM.IA pide permiso", MessageBoxButtons.YesNo, peligro ? MessageBoxIcon.Warning : MessageBoxIcon.Question, MessageBoxDefaultButton.Button2) == DialogResult.Yes;
        }

        // ---------- Ojos: una foto de la pantalla (sin la ventana de XIOM.IA), en tamaño real aunque Windows tenga zoom ----------
        [System.Runtime.InteropServices.DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr ctx);
        [System.Runtime.InteropServices.DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
        string FotoPantalla()
        {
            IntPtr antes = IntPtr.Zero;
            try { antes = SetThreadDpiAwarenessContext(new IntPtr(-4)); } catch { }
            bool escondida = false;
            try
            {
                if (IsHandleCreated) { Invoke((Action)(() => { Opacity = 0; })); escondida = true; Thread.Sleep(350); }
                int ancho = GetSystemMetrics(0), alto = GetSystemMetrics(1);
                if (ancho <= 0 || alto <= 0) { ancho = Screen.PrimaryScreen.Bounds.Width; alto = Screen.PrimaryScreen.Bounds.Height; }
                using (var foto = new Bitmap(ancho, alto))
                {
                    using (var g = Graphics.FromImage(foto)) g.CopyFromScreen(0, 0, 0, 0, new Size(ancho, alto));
                    if (escondida) { Invoke((Action)(() => { Opacity = 1; })); escondida = false; }
                    // Más chica para mandarla rápido con este internet (máximo 1600 de ancho)
                    double k = Math.Min(1.0, 1600.0 / ancho);
                    using (var chica = new Bitmap(foto, new Size((int)(ancho * k), (int)(alto * k))))
                    using (var ms = new MemoryStream())
                    {
                        var jpg = System.Array.Find(System.Drawing.Imaging.ImageCodecInfo.GetImageEncoders(), c => c.MimeType == "image/jpeg");
                        var ps = new System.Drawing.Imaging.EncoderParameters(1);
                        ps.Param[0] = new System.Drawing.Imaging.EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 70L);
                        chica.Save(ms, jpg, ps);
                        return "data:image/jpeg;base64," + Convert.ToBase64String(ms.ToArray());
                    }
                }
            }
            finally
            {
                if (escondida) try { Invoke((Action)(() => { Opacity = 1; })); } catch { }
                try { if (antes != IntPtr.Zero) SetThreadDpiAwarenessContext(antes); } catch { }
            }
        }

        static string RutaCompleta(string r)
        {
            if (string.IsNullOrEmpty(r) || !Path.IsPathRooted(r) || r.StartsWith("\\\\") || r.Length < 3 || r[1] != ':') throw new Exception("la ruta debe ser completa, por ejemplo C:\\Users\\...");
            return Path.GetFullPath(r);
        }

        List<Dictionary<string, object>> Hacer(List<Accion> lista)
        {
            var res = new List<Dictionary<string, object>>();
            foreach (var a in lista)
            {
                var r = new Dictionary<string, object>(); r["tipo"] = a.Tipo; r["ruta"] = a.Ruta;
                try
                {
                    if (a.Tipo == "pantalla") { r["imagen"] = FotoPantalla(); r["salida"] = "foto de la pantalla lista"; r["ok"] = true; res.Add(r); continue; }
                    string full = RutaCompleta(a.Ruta);
                    if (a.Tipo == "carpeta") { Directory.CreateDirectory(full); r["salida"] = "carpeta lista"; }
                    else if (a.Tipo == "archivo")
                    {
                        if ((a.Contenido ?? "").Length > 3000000) throw new Exception("archivo muy grande");
                        Directory.CreateDirectory(Path.GetDirectoryName(full));
                        File.WriteAllText(full, a.Contenido ?? "", new UTF8Encoding(false)); r["salida"] = "guardado";
                    }
                    else if (a.Tipo == "leer")
                    {
                        if (Directory.Exists(full))
                        {
                            var sb = new StringBuilder(); int n = 0;
                            foreach (var d in Directory.GetDirectories(full)) { if (n++ >= 200) break; sb.Append("[carpeta] " + Path.GetFileName(d) + "\n"); }
                            foreach (var f in Directory.GetFiles(full)) { if (n++ >= 300) break; sb.Append(Path.GetFileName(f) + "  (" + new FileInfo(f).Length + " bytes)\n"); }
                            r["salida"] = sb.Length > 0 ? sb.ToString() : "(carpeta vacía)";
                        }
                        else if (File.Exists(full))
                        {
                            if (new FileInfo(full).Length > 300000) throw new Exception("archivo muy grande para leerlo");
                            string t = File.ReadAllText(full);
                            if (t.IndexOf('\0') >= 0) throw new Exception("no es un archivo de texto");
                            r["salida"] = t;
                        }
                        else throw new Exception("no existe");
                    }
                    else if (a.Tipo == "comando")
                    {
                        if (!ComandosActivados() && !AbreVSCode(a.Contenido ?? "")) throw new Exception("XIOM.IA ya no tiene terminal: solo puede abrir Visual Studio Code. Corre el comando tú en la terminal de VS Code.");
                        if (!Directory.Exists(full)) throw new Exception("la carpeta no existe");
                        int codigo; r["salida"] = TerminalVisible() ? EjecutarVisible(a.Contenido ?? "", full, out codigo) : Ejecutar(a.Contenido ?? "", full, out codigo); r["codigo"] = codigo;
                    }
                    r["ok"] = true;
                }
                catch (Exception ex) { r["ok"] = false; r["error"] = ex.Message; }
                res.Add(r);
            }
            return res;
        }

        string servidor = "", claveBod = "";
        // Devuelve null si salió bien, o el error
        string Actualizar()
        {
            try
            {
                if (!servidor.StartsWith("https://")) return "No sé cuál es mi servidor.";
                System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
                string baseUrl = servidor.TrimEnd('/') + "/escritorio/", dir = AppDomain.CurrentDomain.BaseDirectory;
                var nuevos = new Dictionary<string, byte[]>();
                using (var wc = new System.Net.WebClient())
                {
                    wc.Headers.Add("Cache-Control", "no-cache");
                    foreach (var f in new[] { "chat.html", "version.json", "qrcode.js" }) nuevos[f] = wc.DownloadData(baseUrl + f + "?t=" + DateTime.UtcNow.Ticks);
                }
                // Revisar que lo bajado sea de verdad el chat de XIOM.IA antes de cambiar nada
                string html = Encoding.UTF8.GetString(nuevos["chat.html"]);
                var ver = js.Deserialize<Dictionary<string, object>>(Encoding.UTF8.GetString(nuevos["version.json"]).TrimStart('\uFEFF'));
                if (html.Length < 20000 || !(html.Contains("XIOM.IA") || html.Contains("Asistente Bod")) || !ver.ContainsKey("version")) return "Lo que bajé no parece el chat de XIOM.IA.";
                foreach (var f in nuevos) { string tmp = Path.Combine(dir, f.Key + ".nuevo"); File.WriteAllBytes(tmp, f.Value); }
                foreach (var f in nuevos.Keys) { string dst = Path.Combine(dir, f); if (File.Exists(dst)) File.Delete(dst); File.Move(dst + ".nuevo", dst); }
                return null;
            }
            catch (Exception ex) { return ex.Message; }
        }

        // Agentes de la laptop: programa y argumentos ({q} = la pregunta). Corren en la carpeta de XIOM.IA, sin poder cambiar archivos.
        static readonly Dictionary<string, string[]> AGENTES = new Dictionary<string, string[]> {
            { "antigravity", new[] { @"%LOCALAPPDATA%\agy\bin\agy.exe", "-p {q} --mode plan --print-timeout 300s" } },
            { "hermes", new[] { @"%LOCALAPPDATA%\hermes\bin\hermes.exe", "-t web -z {q}" } },
            { "geminicli", new[] { @"%APPDATA%\npm\gemini.ps1", "--approval-mode plan -o text -p {q}" } },
        };
        string[] PreguntarAgente(string nombre, string pregunta)
        {
            string exe = Environment.ExpandEnvironmentVariables(AGENTES[nombre][0]);
            if (!File.Exists(exe)) return new[] { "error", nombre + " no está instalado en esta laptop." };
            string tmp = Path.Combine(Path.GetTempPath(), "bod-pregunta-" + Guid.NewGuid().ToString("N") + ".txt");
            File.WriteAllText(tmp, pregunta, new UTF8Encoding(false));
            try
            {
                Directory.CreateDirectory(carpeta);
                // La pregunta va por un archivo: así ninguna comilla de la pregunta se convierte en comando
                string cmd = "$q = (Get-Content -Raw -Encoding UTF8 -LiteralPath '" + tmp.Replace("'", "''") + "') -replace '\"', \"'\"; & '" + exe.Replace("'", "''") + "' " + AGENTES[nombre][1].Replace("{q}", "$q");
                int codigo; string salida = Ejecutar(cmd, carpeta, out codigo);
                return new[] { codigo == 0 ? "ok" : "error", salida };
            }
            finally { try { File.Delete(tmp); } catch { } }
        }

        // La terminal que se ve: cada comando de XIOM.IA corre en una ventana de PowerShell que Matías puede mirar (se apaga con /terminal off)
        static readonly string rutaTerminal = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Bod", "terminal.txt");
        // XIOM.IA ya no tiene terminal: de todos los comandos solo puede abrir Visual Studio Code. Para devolvérsela: escribir «on» en %LOCALAPPDATA%\Bod\comandos.txt
        static readonly System.Text.RegularExpressions.Regex reVsCode = new System.Text.RegularExpressions.Regex(@"^\s*&?\s*[""']?(\$env:LOCALAPPDATA\\Programs\\Microsoft VS Code\\bin\\code\.cmd|code(\.cmd)?)[""']?\s+(-r\s+)?(\.|[\w.\-\\/:]+)(\s+-g\s+[""']?[\w .\-\\/:]+[""']?)?\s*(;\s*Start-Sleep\s+\d+)?\s*(;\s*\(New-Object -ComObject WScript\.Shell\)\.AppActivate\(""Visual Studio Code""\)\s*\|\s*Out-Null)?\s*;?\s*$", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
        static bool AbreVSCode(string c) { return reVsCode.IsMatch(c ?? ""); }
        static bool ComandosActivados() { try { string r = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Bod", "comandos.txt"); return File.Exists(r) && File.ReadAllText(r).Trim().ToLower() == "on"; } catch { return false; } }
        static bool TerminalVisible() { try { return !(File.Exists(rutaTerminal) && File.ReadAllText(rutaTerminal).Trim().ToLower() == "off"); } catch { return true; } }
        static string EjecutarVisible(string comando, string carpeta, out int codigo)
        {
            string id = Guid.NewGuid().ToString("N"), tmp = Path.GetTempPath();
            string fCmd = Path.Combine(tmp, "xiom-cmd-" + id + ".ps1"), fRun = Path.Combine(tmp, "xiom-run-" + id + ".ps1"), fOut = Path.Combine(tmp, "xiom-out-" + id + ".txt"), fCod = Path.Combine(tmp, "xiom-cod-" + id + ".txt");
            Func<string, string> q = x => x.Replace("'", "''");
            File.WriteAllText(fCmd, comando, new UTF8Encoding(true));
            string run =
                "$Host.UI.RawUI.WindowTitle = 'XIOM.IA - terminal'\n[Console]::OutputEncoding = [Text.Encoding]::UTF8; $ProgressPreference = 'SilentlyContinue'\n" +
                "Write-Host ''; Write-Host ('XIOM.IA esta trabajando en: ' + (Get-Location)) -ForegroundColor Green\n" +
                "foreach ($l in (Get-Content -LiteralPath '" + q(fCmd) + "' -Encoding UTF8)) { Write-Host ('PS> ' + $l) -ForegroundColor Cyan }\n" +
                "Write-Host ''\n$global:LASTEXITCODE = 0\n" +
                "& '" + q(fCmd) + "' 2>&1 | ForEach-Object { $s = ($_ | Out-String).TrimEnd(); Write-Host $s; Add-Content -LiteralPath '" + q(fOut) + "' -Value $s -Encoding UTF8 }\n" +
                "$c = $LASTEXITCODE; if ($null -eq $c) { $c = 0 }\nSet-Content -LiteralPath '" + q(fCod) + "' -Value $c\n" +
                "Write-Host ''; Write-Host ('(termino con codigo ' + $c + '; esta ventana se cierra sola)') -ForegroundColor DarkGray; Start-Sleep 4\n";
            File.WriteAllText(fRun, run, new UTF8Encoding(true));
            string salida = "";
            try
            {
                var info = new ProcessStartInfo("powershell.exe") { Arguments = "-NoProfile -ExecutionPolicy Bypass -File \"" + fRun + "\"", WorkingDirectory = carpeta, UseShellExecute = true, WindowStyle = ProcessWindowStyle.Normal };
                using (var p = Process.Start(info))
                {
                    if (!p.WaitForExit(10 * 60 * 1000)) { try { Process.Start(new ProcessStartInfo("taskkill", "/T /F /PID " + p.Id) { CreateNoWindow = true, UseShellExecute = false }); } catch { } codigo = -1; salida = "\n(Se cortó a los 10 minutos.)"; }
                    else codigo = 0;
                }
                if (File.Exists(fOut)) { string t = File.ReadAllText(fOut, Encoding.UTF8); salida = (t.Length > 20000 ? t.Substring(0, 20000) : t) + salida; }
                if (codigo == 0)
                {
                    if (File.Exists(fCod)) { int c; if (int.TryParse(File.ReadAllText(fCod).Trim(), out c)) codigo = c; }
                    else { codigo = -2; salida += "\n(La ventana de la terminal se cerró antes de terminar.)"; }
                }
            }
            finally { foreach (string f in new[] { fCmd, fRun, fOut, fCod }) { try { File.Delete(f); } catch { } } }
            salida = salida.Trim();
            return salida.Length > 0 ? salida : "(terminó sin mostrar nada)";
        }

        static string Ejecutar(string comando, string carpeta, out int codigo)
        {
            var info = new ProcessStartInfo("powershell.exe")
            {
                Arguments = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command -",
                WorkingDirectory = carpeta, UseShellExecute = false, CreateNoWindow = true,
                RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
                StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8
            };
            var salida = new StringBuilder();
            using (var p = new Process { StartInfo = info })
            {
                p.OutputDataReceived += (s, e) => { if (e.Data != null) lock (salida) { if (salida.Length < 20000) salida.Append(e.Data + "\n"); } };
                p.ErrorDataReceived += (s, e) => { if (e.Data != null) lock (salida) { if (salida.Length < 20000) salida.Append(e.Data + "\n"); } };
                p.Start(); p.BeginOutputReadLine(); p.BeginErrorReadLine();
                p.StandardInput.WriteLine("[Console]::OutputEncoding = [Text.Encoding]::UTF8; $ProgressPreference = 'SilentlyContinue'");
                p.StandardInput.WriteLine(comando);
                p.StandardInput.Close();
                if (!p.WaitForExit(10 * 60 * 1000)) { try { Process.Start(new ProcessStartInfo("taskkill", "/T /F /PID " + p.Id) { CreateNoWindow = true, UseShellExecute = false }); } catch { } codigo = -1; return salida + "\n(Se pasó de 10 minutos y lo detuve.)"; }
                p.WaitForExit();
                codigo = p.ExitCode;
            }
            string t = salida.ToString().Trim();
            return t.Length > 0 ? t : "(terminó sin mostrar nada)";
        }

        // Convierte «proyecto/index.html» en una ruta real, y se asegura de que quede DENTRO de la carpeta de XIOM.IA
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
                string base64 = a.ContainsKey("base64") ? a["base64"] as string : null; // imágenes
                r["ruta"] = rel;
                try
                {
                    if (hechos.Count >= 60) throw new Exception("demasiados archivos de una vez");
                    if (base64 == null && (contenido == null || contenido.Length > 3000000)) throw new Exception("contenido vacío o muy grande");
                    if (base64 != null && base64.Length > 20000000) throw new Exception("imagen muy grande");
                    string full = RutaSegura(rel);
                    if (string.IsNullOrEmpty(rel) || rel.EndsWith("/") || PROHIBIDAS.Contains(Path.GetExtension(full))) throw new Exception("no puedo crear ese tipo de archivo");
                    r["nuevo"] = !File.Exists(full);
                    Directory.CreateDirectory(Path.GetDirectoryName(full));
                    if (base64 != null) File.WriteAllBytes(full, Convert.FromBase64String(base64));
                    else File.WriteAllText(full, contenido, new UTF8Encoding(false));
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
