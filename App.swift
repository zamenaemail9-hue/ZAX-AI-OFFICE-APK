import UIKit
import WebKit
import Security

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = OfficeController()
        w.makeKeyAndVisible(); window = w
        return true
    }
}

private enum Vault {
    static let service = "uz.zax.office.ios"
    static func read(_ key: String) -> String {
        var query: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: key]
        query[kSecReturnData as String] = true; query[kSecMatchLimit as String] = kSecMatchLimitOne
        var value: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &value) == errSecSuccess, let data = value as? Data else { return "" }
        return String(data: data, encoding: .utf8) ?? ""
    }
    static func write(_ key: String, _ value: String) -> Bool {
        let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: key]
        if value.isEmpty { let s = SecItemDelete(query as CFDictionary); return s == errSecSuccess || s == errSecItemNotFound }
        let data = Data(value.utf8)
        let status = SecItemUpdate(query as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        if status == errSecSuccess { return true }
        guard status == errSecItemNotFound else { return false }
        var add = query; add[kSecValueData as String] = data; add[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        return SecItemAdd(add as CFDictionary, nil) == errSecSuccess
    }
}

private final class LocalWeb: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.scheme == "zaxoffice", url.host == "localhost", let root = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true) else {
            task.didFailWithError(URLError(.badURL)); return
        }
        let path = url.path == "/" || url.path.isEmpty ? "index.html" : String(url.path.dropFirst())
        let file = root.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(root.standardizedFileURL.path + "/"), let data = try? Data(contentsOf: file) else { task.didFailWithError(URLError(.fileDoesNotExist)); return }
        let types = ["html":"text/html; charset=utf-8", "js":"application/javascript; charset=utf-8", "css":"text/css; charset=utf-8", "json":"application/json", "svg":"image/svg+xml", "png":"image/png", "jpg":"image/jpeg", "webp":"image/webp", "woff2":"font/woff2", "woff":"font/woff", "ico":"image/x-icon"]
        let headers = ["Content-Type": types[file.pathExtension.lowercased()] ?? "application/octet-stream", "Access-Control-Allow-Origin":"*", "Cache-Control":"no-store"]
        guard let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers) else { task.didFailWithError(URLError(.badServerResponse)); return }
        task.didReceive(response); task.didReceive(data); task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

private final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) { completionHandler(nil) }
}

private final class OfficeController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private var web: WKWebView!
    private var revision = 0
    private var busy = false
    private let local = LocalWeb()
    private let defaultModel = "gemini-3.5-flash-lite"
    private let redirect = NoRedirect()
    private lazy var session: URLSession = {
        let cfg = URLSessionConfiguration.ephemeral; cfg.timeoutIntervalForRequest = 40; cfg.timeoutIntervalForResource = 45
        return URLSession(configuration: cfg, delegate: redirect, delegateQueue: nil)
    }()
    private func matches(_ s: String, _ pattern: String) -> Bool { s.range(of: pattern, options: .regularExpression) != nil }
    private func model() -> String { let m = Vault.read("model"); return matches(m, "^[A-Za-z0-9._-]+$") ? m : defaultModel }
    private func json(_ object: Any) -> String { guard let data = try? JSONSerialization.data(withJSONObject: object, options: [.fragmentsAllowed]), let string = String(data: data, encoding: .utf8) else { return "null" }; return string }
    private func config() -> String { json(["configured": !Vault.read("key").isEmpty, "model":model(), "telegram": matches(Vault.read("token"), "^[0-9]+:[A-Za-z0-9_-]+$") && matches(Vault.read("chat"), "^-?[0-9]+$"), "revision":revision]) }
    override func viewDidLoad() {
        super.viewDidLoad(); view.backgroundColor = UIColor(red: 0.06, green: 0.035, blue: 0.11, alpha: 1)
        let c = WKWebViewConfiguration(); c.setURLSchemeHandler(local, forURLScheme: "zaxoffice"); c.websiteDataStore = .default()
        let bridge = """
        (() => {
          let config = \(config()); let seq = 0; const results = new Map();
          const send = (obj) => window.webkit.messageHandlers.zax.postMessage(obj);
          window.__zaxConfig = value => {config=value;};
          window.__zaxResult = (id,value) => {results.set(id,JSON.stringify(value)); setTimeout(()=>results.delete(id),60000);};
          window.ZaxNative = {
            configuration: () => JSON.stringify(config),
            submit: (operation, body) => {const id=String(++seq)+'-'+String(Date.now());send({type:'request',id,operation,body});return id;},
            poll: id => {const v=results.get(id)||'';results.delete(id);return v;},
            saveText: (name,content) => send({type:'export',name,content})
          };
        })();
        """
        c.userContentController.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true)); c.userContentController.add(self, name: "zax")
        web = WKWebView(frame: .zero, configuration: c); web.navigationDelegate = self; web.isOpaque = false; web.backgroundColor = view.backgroundColor
        let button = UIButton(type: .system); button.setTitle("AI / Telegram sozlamalari", for: .normal); button.tintColor = UIColor(red: 0.82, green: 0.67, blue: 1, alpha: 1); button.addTarget(self, action: #selector(settings), for: .touchUpInside)
        let stack = UIStackView(arrangedSubviews: [button,web]); stack.axis = .vertical; stack.spacing = 4; stack.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(stack)
        NSLayoutConstraint.activate([stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),stack.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),stack.leadingAnchor.constraint(equalTo: view.leadingAnchor),stack.trailingAnchor.constraint(equalTo: view.trailingAnchor),button.heightAnchor.constraint(equalToConstant: 40)])
        if let url = URL(string:"zaxoffice://localhost/index.html") { web.load(URLRequest(url:url)) }
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let u = navigationAction.request.url; decisionHandler(u?.scheme == "zaxoffice" && u?.host == "localhost" ? .allow : .cancel)
    }
    @objc private func settings() {
        let a = UIAlertController(title:"ZAX AI OFFICE", message:"API kalitlari Keychain’da saqlanadi. AI matnlari Google’ga, hisobotlar sozlansa Telegram’ga yuboriladi. Bepul kvotali API hisobidan foydalaning.", preferredStyle:.alert)
        for (title,value,secret) in [("Gemini API key",Vault.read("key"),true),("Gemini model",model(),false),("Telegram token (ixtiyoriy)",Vault.read("token"),true),("Telegram chat ID",Vault.read("chat"),false)] {
            a.addTextField { f in f.placeholder=title;f.text=value;f.isSecureTextEntry=secret;f.autocorrectionType = .no;f.autocapitalizationType = .none }
        }
        a.addAction(UIAlertAction(title:"Bekor",style:.cancel)); a.addAction(UIAlertAction(title:"Saqlash",style:.default) { [weak self, weak a] _ in
            guard let self = self, let fields = a?.textFields, fields.count == 4 else {return}
            let values = fields.map { ($0.text ?? "").trimmingCharacters(in:.whitespacesAndNewlines) }
            guard self.matches(values[1],"^[A-Za-z0-9._-]+$"), (values[2].isEmpty && values[3].isEmpty) || (self.matches(values[2],"^[0-9]+:[A-Za-z0-9_-]+$") && self.matches(values[3],"^-?[0-9]+$")) else { self.notice("Sozlamalar noto‘g‘ri");return }
            let saved = zip(["key","model","token","chat"],values).map { Vault.write($0.0,$0.1) }.allSatisfy { $0 }
            self.revision += 1; self.web.evaluateJavaScript("window.__zaxConfig(\(self.config()))",completionHandler:nil)
            self.notice(saved ? "Saqlandi. Sozlamalar → Ulanishni tekshirish." : "Keychain: ayrim sozlamalar saqlanmadi.")
        }); present(a,animated:true)
    }
    private func notice(_ message: String) { let a=UIAlertController(title:"ZAX AI OFFICE",message:message,preferredStyle:.alert);a.addAction(UIAlertAction(title:"OK",style:.default));DispatchQueue.main.async { if self.presentedViewController == nil { self.present(a,animated:true) } } }
    private func result(_ id: String,_ status: Int,_ body: String = "{}") {
        web.evaluateJavaScript("window.__zaxResult(\(json(id)),\(json(["status":status,"body":body])))", completionHandler:nil)
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.scheme == "zaxoffice", message.frameInfo.request.url?.host == "localhost", let p=message.body as? [String:Any], let kind=p["type"] as? String else {return}
        if kind == "export" { if let name=p["name"] as? String,let content=p["content"] as? String { export(name,content) };return }
        guard kind == "request", let id=p["id"] as? String, id.count < 80,let op=p["operation"] as? String,let body=p["body"] as? String,body.utf8.count < 500000 else {return}
        guard !busy else {result(id,429);return}
        var url: URL?; var payload=Data(body.utf8);var apiKey=""
        if op == "gemini" {
            apiKey=Vault.read("key");guard !apiKey.isEmpty else {result(id,403);return}
            url=URL(string:"https://generativelanguage.googleapis.com/v1beta/models/\(model()):generateContent")
        } else if op == "telegram" {
            let token=Vault.read("token"), chat=Vault.read("chat")
            guard matches(token,"^[0-9]+:[A-Za-z0-9_-]+$"),matches(chat,"^-?[0-9]+$"),let obj=(try? JSONSerialization.jsonObject(with:payload)) as? [String:Any],let text=obj["text"] as? String,!text.isEmpty,text.utf16.count<=3500 else {result(id,400);return}
            url=URL(string:"https://api.telegram.org/bot\(token)/sendMessage");payload=Data(json(["chat_id":chat,"text":text,"disable_web_page_preview":true]).utf8)
        } else {result(id,400);return}
        guard let endpoint=url else {result(id,400);return}
        var request=URLRequest(url:endpoint);request.httpMethod="POST";request.httpBody=payload;request.setValue("application/json",forHTTPHeaderField:"Content-Type");if !apiKey.isEmpty {request.setValue(apiKey,forHTTPHeaderField:"x-goog-api-key")}
        busy=true;session.dataTask(with:request) { [weak self] data,response,error in
            DispatchQueue.main.async { guard let self=self else {return};self.busy=false
                guard error == nil,let http=response as? HTTPURLResponse,let data=data,data.count<=1500000 else {self.result(id,502);return}
                guard (200...299).contains(http.statusCode),http.statusCode != 204 else {self.result(id,http.statusCode == 204 ? 502 : http.statusCode);return}
                if op == "telegram" { let obj=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any];self.result(id,200,self.json(["ok":obj?["ok"] as? Bool ?? false])) }
                else { self.result(id,200,String(data:data,encoding:.utf8) ?? "{}") }
            }
        }.resume()
    }
    private func export(_ name:String,_ content:String) {
        guard matches(name,"^[A-Za-z0-9_.-]{1,120}$"),name != ".",name != "..",content.utf8.count<=5000000,presentedViewController == nil else {return}
        let folder=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true);let file=folder.appendingPathComponent(name)
        do {try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true,attributes:nil);try Data(content.utf8).write(to:file,options:.atomic)} catch {notice("Fayl saqlanmadi");return}
        let a=UIActivityViewController(activityItems:[file],applicationActivities:nil);a.popoverPresentationController?.sourceView=view;a.popoverPresentationController?.sourceRect=CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1);a.completionWithItemsHandler={_,_,_,_ in try? FileManager.default.removeItem(at:folder)};present(a,animated:true)
    }
}
