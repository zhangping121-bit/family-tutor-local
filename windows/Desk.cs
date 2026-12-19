using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading;
using System.Threading.Tasks;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

class Desk : Form {
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    readonly WebView2 view = new WebView2();
    readonly NotifyIcon tray = new NotifyIcon();
    readonly ContextMenuStrip settings = new ContextMenuStrip();
    readonly string url, state;
    readonly bool smoke, personal;
    bool exit;
    readonly Label loading = new Label { Text="正在打开家庭学习资料…", Dock=DockStyle.Fill, TextAlign=ContentAlignment.MiddleCenter };
    void Command(string args) {
        Process.Start(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Manager.exe"),args);
    }
    void RestoreWindow() { Show(); WindowState=FormWindowState.Normal; Activate(); }
    void Quit() { exit=true; Close(); }
    Desk(string[] args) {
        bool w=Array.IndexOf(args,"--workbuddy")>=0;
        smoke=Array.IndexOf(args,"--smoke")>=0;
        personal=File.Exists(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"personal.flag"));
        url="http://127.0.0.1:"+(personal && !w?"17923":"18943")+(w?"/coach":"/");
        state=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"FamilyTutorDesktop",personal?"Personal":"Profile");
        if(smoke){state=args[1];url="http://127.0.0.1:"+int.Parse(args[2])+(w?"/coach":"/");}
        Directory.CreateDirectory(state);
        Text=w?"家有同桌 WorkBuddy":"家有同桌";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Font=new Font("Microsoft YaHei UI",11);
        BackColor=Color.FromArgb(250,249,244);
        ForeColor=Color.FromArgb(29,50,48);
        StartPosition=FormStartPosition.CenterScreen;
        Size=new Size(Math.Min(1280,Screen.PrimaryScreen.WorkingArea.Width),Math.Min(860,Screen.PrimaryScreen.WorkingArea.Height));
        MinimumSize=new Size(480,400);
        if(smoke) {ShowInTaskbar=false;StartPosition=FormStartPosition.Manual; Location=new Point(-4000,0);}
        settings.Font=Font;
        settings.Closed+=(sender,args2)=>view.Focus();
        settings.Items.Add("打印当前页",null,(s,e)=>{if(view.CoreWebView2!=null)view.CoreWebView2.ShowPrintUI();});
        if(!personal) {
            settings.Items.Add("启用或连接 WorkBuddy",null,(s,e)=>Command("--enable"));
            var updates=new ToolStripMenuItem("软件更新");
            string file=Path.Combine(state,"mode");
            string[] modes={"auto","notify","manual"};
            string[] titles={"自动更新（完全退出后安装）","提醒更新","手动更新"};
            for(int i=0;i<3;i++){
                string mode=modes[i];
                var option=new ToolStripMenuItem(titles[i]);
                option.Checked=(File.Exists(file)?File.ReadAllText(file):"auto")==mode;
                option.Click+=(s,e)=>{
                    File.WriteAllText(file,mode);
                    foreach(ToolStripItem item in updates.DropDownItems)if(item is ToolStripMenuItem)((ToolStripMenuItem)item).Checked=item==option;
                };
                updates.DropDownItems.Add(option);
            }
            updates.DropDownOpening+=(sender,e)=>{
                string selected=File.Exists(file)?File.ReadAllText(file):"auto";
                for(int i=0;i<modes.Length;i++)
                    ((ToolStripMenuItem)updates.DropDownItems[i]).Checked=selected==modes[i];
            };
            updates.DropDownItems.Add(new ToolStripSeparator());
            updates.DropDownItems.Add("检查更新",null,(s,e)=>Command("--check"));
            settings.Items.Add(updates);
        }
        var advanced=new ToolStripMenuItem("高级设置");
        var diagnose=new ToolStripMenuItem("故障排查模式"){CheckOnClick=true};
        var browse=new ToolStripMenuItem("在浏览器中打开"){Visible=false};
        diagnose.CheckedChanged+=(s,e)=>{browse.Visible=diagnose.Checked;};
        browse.Click+=(s,e)=>{if(diagnose.Checked)Process.Start(url);};
        advanced.DropDownItems.Add(diagnose);advanced.DropDownItems.Add(browse);
        settings.Items.Add(advanced);
        settings.Items.Add("退出客户端",null,(s,e)=>Quit());
        view.Dock=DockStyle.Fill;
        Controls.Add(loading);Controls.Add(view);
        tray.Icon=Icon;tray.Text=Text;
        tray.ContextMenuStrip=new ContextMenuStrip();
        tray.ContextMenuStrip.Items.Add("打开"+Text,null,(s,e)=>RestoreWindow());
        var recovery=tray.ContextMenuStrip.Items.Add("故障排查模式",null,(s,e)=>{
            if(!loading.Visible){RestoreWindow(); return;}
            settings.Show(Cursor.Position);
        });
        recovery.Visible=false;
        loading.VisibleChanged+=(s,e)=>{ recovery.Visible=loading.Visible; };
        tray.ContextMenuStrip.Items.Add("退出客户端",null,(s,e)=>Quit());
        tray.DoubleClick+=(s,e)=>RestoreWindow();
        tray.Visible=!smoke;
        Shown+=async(s,e)=>await Open();
        FormClosing+=(s,e)=>{if(!exit && e.CloseReason==CloseReason.UserClosing){e.Cancel=true; Hide();}};
        FormClosed+=(s,e)=>{tray.Dispose();settings.Dispose();view.Dispose();};
    }
    bool IsClientPage(string address){
        Uri uri;
        return Uri.TryCreate(address,UriKind.Absolute,out uri) && uri.GetLeftPart(UriPartial.Authority)==new Uri(url).GetLeftPart(UriPartial.Authority)
            && (uri.AbsolutePath=="/"||uri.AbsolutePath=="/coach");
    }
    async Task Open(){
        try{
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(state,"WebView"));
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.Settings.AreDevToolsEnabled=false;
            // Only the top-level local document may request the native menu. No command or path is accepted.
            core.Settings.IsWebMessageEnabled=true;
            core.WebMessageReceived+=(sender,args)=>{
                if(args.WebMessageAsJson!="\"familydesk.clientMenu\""||!IsClientPage(args.Source)||!IsClientPage(core.Source))return;
                Point pt=view.PointToClient(Cursor.Position);
                if(!view.ClientRectangle.Contains(pt))pt=new Point(28,100);
                settings.Show(view,pt);
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(@"
              if(window===window.top && location.origin==='" + new Uri(url).GetLeftPart(UriPartial.Authority) + @"' && ['/', '/coach'].includes(location.pathname)){
                const request=e=>{
                  if(e.isTrusted)chrome.webview.postMessage('familydesk.clientMenu');
                };
                const bind=()=>{
                  const menu=document.querySelector('#sub11[aria-label=系统设置目录]');
                  const check=menu?.querySelector('button[data-page=checkSettings]');
                  const picker=menu?.querySelector('#settingsPicker43 select');
                  if(!check||!picker||menu.querySelector('#desktopSettings'))return;
                  const entry=document.createElement('button');
                  entry.id='desktopSettings';entry.dataset.page='desktopSettings';entry.type='button';entry.textContent='客户端设置';
                  entry.setAttribute('aria-haspopup','menu');
                  entry.onclick=e=>{e.stopPropagation();request(e)};
                  check.after(entry);
                  const group=Array.from(picker.children).find(g=>g.label==='服务与设备');
                  if(group&&!picker.querySelector('option[value=desktopSettings]')){
                    const opt=new Option('客户端设置','desktopSettings');
                    group.append(opt);
                    picker.addEventListener('change',e=>{
                      if(picker.value!=='desktopSettings')return;
                      e.stopImmediatePropagation();
                      picker.value=menu.querySelector('[aria-current=page]')?.dataset.page||'settings';
                      request(e);
                    },true);
                  }
                };
                document.addEventListener('DOMContentLoaded',()=>{
                  const watch=new MutationObserver(bind);
                  watch.observe(document.getElementById('sub11')||document.body,{childList:true,subtree:true});
                  bind();
                },{once:true});
              }");
            core.Settings.AreHostObjectsAllowed=false;
            core.NavigationStarting+=(s,e)=>{
                Uri dest;
                if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out dest)||dest.GetLeftPart(UriPartial.Authority)!=new Uri(url).GetLeftPart(UriPartial.Authority)){
                    e.Cancel=true;
                    if(dest!=null && dest.Scheme=="https" && e.IsUserInitiated)Process.Start(dest.AbsoluteUri);
                }
            };
            core.NewWindowRequested+=(s,e)=>{
                Uri dest;
                if(Uri.TryCreate(e.Uri,UriKind.Absolute,out dest)&&dest.Scheme=="https"){
                    e.Handled=true;if(e.IsUserInitiated)Process.Start(dest.AbsoluteUri);
                }
            };
            core.NavigationCompleted+=async(s,e)=>{
                if(!e.IsSuccess){loading.Text="页面未能打开，请检查本地服务后重新启动。";loading.Show();return;}
                loading.Hide();
                if(smoke){
                    await Task.Delay(2400);
                    File.WriteAllText(Path.Combine(state,"result.txt"),await core.ExecuteScriptAsync("document.body.innerText.slice(0,180)"));
                    using(var f=File.Create(Path.Combine(state,"screen.png")))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
                    Quit();
                }
            };
            core.Navigate(url);
        } catch(Exception ex){
            if(smoke){File.WriteAllText(Path.Combine(state,"error.txt"),ex.ToString());Quit();}
            else loading.Text="无法打开桌面窗口，请检查 Microsoft Edge WebView2 运行时。\n可右击托盘图标打开故障排查。\n"+ex.Message;
        }
    }
    [STAThread] static void Main(string[] args){
        SetProcessDPIAware();Application.EnableVisualStyles();
        if(Array.IndexOf(args,"--runtime-check")>=0){
            try { CoreWebView2Environment.GetAvailableBrowserVersionString(); }
            catch { Environment.ExitCode=2; }
            return;
        }
        bool first;
        string id="FamilyTutorDesktop_"+(Array.IndexOf(args,"--workbuddy")>=0?"W":"Local");
        if(Array.IndexOf(args,"--smoke")>=0)id+=Guid.NewGuid().ToString();
        using(var focus=new EventWaitHandle(false,EventResetMode.AutoReset,id,out first)){
            if(!first){focus.Set();return;}
            using(var desk=new Desk(args))
            using(var poll=new System.Windows.Forms.Timer{Interval=250}){
                poll.Tick+=(s,e)=>{if(focus.WaitOne(0))desk.RestoreWindow();};
                poll.Start();
                Application.Run(desk);
            }
        }
    }
}
