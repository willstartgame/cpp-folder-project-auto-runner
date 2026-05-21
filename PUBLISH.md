# VS Code 擴充功能上架指引 (VS Code Extension Publishing Guide)

這份文件將指引您如何將 **C++ Folder Project Auto Runner** 擴充功能打包並上架到官方的 **Visual Studio Code Marketplace**。

---

## 📋 準備步驟 (Prerequisites)

在上架之前，您需要註冊開發者帳號並取得權限權杖 (Token)。請按照以下步驟操作：

### 1. 註冊 Azure DevOps 帳號並創立組織
VS Code 擴充功能的發布流程背後是使用 Azure DevOps 進行身分驗證的：
1. 瀏覽 [Azure DevOps](https://dev.azure.com/) 並使用您的 Microsoft 帳號登入。
2. 如果您是第一次使用，請建立一個**組織 (Organization)**（例如：`willliu`）。

### 2. 取得個人存取權杖 (Personal Access Token, PAT)
個人存取權杖是用於代表您在終端機上傳擴充功能的身分證明：
1. 在 Azure DevOps 網頁右上角，點擊 **User Settings (使用者設定)**（小齒輪旁邊的人像/圖示）-> 選擇 **Personal Access Tokens**。
2. 點擊 **New Token** 建立一個新權杖：
   * **Name:** `vsce-publisher` (或您喜好的名字)
   * **Organization:** 選擇 **All accessible organizations** (⚠️ **非常重要**，若選錯會無法發布)
   * **Scopes:** 選擇 **Custom defined**
   * **顯示所有範圍 (Show all scopes)：** 在最下方點擊 **Show all scopes**，找到 **Marketplace**，勾選 **Acquire** 與 **Manage** 權限。
3. 點擊 **Create**，**立即複製產生的 Token** 並妥善保存（網頁關閉後將無法再次檢視）。

### 3. 註冊 Marketplace 發布者 (Publisher)
發布者是用於在商店上唯一識別作者的身分代號（例如：`Willliu`）：
1. 瀏覽 [VS Code Marketplace 發布者管理頁面](https://marketplace.visualstudio.com/manage)。
2. 使用剛才相同的 Microsoft 帳號登入。
3. 點擊 **Create Publisher** 建立發布者：
   * **Name (發布者識別碼)：** 必須與 `package.json` 中的 `"publisher": "Willliu"` **完全一致**。
   * **Display Name (顯示名稱)：** 使用者在商店中看到的作者名稱。
4. 點擊建立即可完成。

---

## 📦 打包與發布流程 (Packaging & Publishing)

一切準備就緒後，請打開終端機 (Terminal)，切換到本專案的根目錄，並執行以下命令：

### 步驟 1: 安裝發布工具 `vsce`
`@vscode/vsce` 是官方提供的 VS Code 擴充功能管理 CLI 工具。
```bash
npm install -g @vscode/vsce
```

### 步驟 2: 登入您的發布者帳號
使用剛才在 Azure DevOps 申請的 **Personal Access Token (PAT)** 進行登入：
```bash
vsce login Willliu
```
*(系統會提示輸入 Personal Access Token，請將剛才複製的 Token 貼上並按 Enter 即可)*

### 步驟 3: 本地打包測試 (.vsix)
在正式發布到商店前，建議先在本地打包成 `.vsix` 安裝檔，進行手動安裝測試：
```bash
vsce package
```
* 執行後，專案根目錄下會生成一個 `cpp-folder-project-auto-runner-0.0.2.vsix` 檔案。
* 您可以打開 VS Code，點選左側 Extensions (擴充功能) 視窗 -> 右上角三個點 `...` -> 選擇 **Install from VSIX... (從 VSIX 安裝)**，選取該檔案進行實際功能測試。

### 步驟 4: 正式發布至 Marketplace
測試確認沒問題後，一鍵發布到 Marketplace：
```bash
vsce publish
```
* 上傳成功後，大約需要 **3 到 5 分鐘** 的安全掃描與索引時間。
* 隨後，任何人都可以直接在 VS Code 的擴充功能商店中搜尋 `C++ Folder Project Auto Runner` 並點擊安裝！

---

## 💡 日後更新版本說明 (Future Updates)

當您未來修改了程式碼並想發布更新版時，只需：
1. **修改版本號：** 開啟 `package.json`，將 `"version": "0.0.2"` 改為新版本（例如 `"version": "0.0.3"` 或 `"version": "0.1.0"`）。
2. **更新 Change Log：** 在 `CHANGELOG.md` 中記錄本次更新細節。
3. **編譯程式碼：** 確保有執行 `npm run compile` 生成最新 JS 程式碼。
4. **一鍵發布：** 在終端機執行 `vsce publish` 即可！
