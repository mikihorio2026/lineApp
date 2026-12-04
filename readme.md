# 制作アプリのタイトル
ざつだんのへや

## 制作アプリの説明（40文字程度）
LINE風アプリを作ってみた

## 工夫した点・こだわった点
チャットの技術を使った上でギミック的なのを考える、というのができそうもなかったので、
逆張りでできるだけ実際に使えそうな形で再現してみた。
わかりやすさ、つかいやすさあたりをがんばってみた。
mdに制作過程をメモした。

入口
- 文章の説明がなくてもなにをしたらいいかがわかる感じ

チャット
- 文章が長くなってもアイコンがおしゃべりしているように見えるよう、アイコンと吹き出しが常に真ん中にくるようにした
- 「自分」が右側にくるようにした
- グルチャの仕様を確認して発言者の名前が出るようにした

## 次回トライしたいこと
ネタが思いつかず初動が遅れて作り込めなかった。
次回はがんばる。

### 1. 名前とアイコンを選んで入室する

考え方

1. 最初にHTMLの部品を取得する
2. データを入れておく箱を作る
3. ボタンが押されたら、入力した名前と選んだアイコンを箱に入れる
4. 登録画面を隠して、チャット画面を表示する

```javascript
// 操作したいHTMLの部品を取得する
const userName = document.getElementById("userName");
const registerButton = document.getElementById("registerButton");
const registerScreen = document.getElementById("registerScreen");
const chatScreen = document.getElementById("chatScreen");

// 名前とアイコンを入れておく箱
let currentUser = "";
let currentIcon = "";

// 入室ボタンが押されたときの処理
registerButton.addEventListener("click", function () {
    currentUser = userName.value;
    currentIcon = document.querySelector('input[name="icon"]:checked').value;

    console.log(currentUser);
    console.log(currentIcon);

    registerScreen.hidden = true;
    chatScreen.hidden = false;
});
```

`addEventListener`：イベントを待ち受ける処理を登録するメソッド。

`input[name="icon"]:checked`：アイコンの選択肢の中から、選択中のものを取得する。

入室ボタンをクリックすると、`function` の `{ }` 内の処理が上から順番に実行される。名前とアイコンを箱に入れた後、画面を切り替える。

```javascript
registerScreen.hidden = true; // 登録画面を隠す
chatScreen.hidden = false;    // チャット画面を表示する
```

HTMLの `hidden` 属性は、要素を非表示にする設定。JavaScriptでは、その要素の `.hidden` に `true` を代入すると隠し、`false` を代入すると表示する。HTMLとJavaScriptで同じ「隠す設定」を操作している。

名前とアイコンはページを開いている間、変数に入れておく。画面を更新すると、もう一度入力する。

### 2. メッセージを送る

1. 送信ボタンが押されたら、入力欄の本文を `currentMessage` に入れる
2. 名前・アイコン・本文・送信日時を `messages` コレクションに1件保存する
3. 保存に成功したら、入力欄を空にする
4. 保存に失敗したら、エラーをコンソールに表示する

```javascript
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
let currentMessage = "";

sendButton.addEventListener("click", function () {
    console.log("送信ボタンが押されました");
    currentMessage = messageInput.value;

    // messagesコレクションにデータを1件保存する
    addDoc(collection(db, "messages"), {
        userName: currentUser,
        icon: currentIcon,
        text: currentMessage,
        createdAt: serverTimestamp()
    })
        .then(function () {
            console.log("Firestoreに保存できました");
            messageInput.value = "";
        })
        .catch(function (error) {
            console.error("保存できませんでした", error);
        });
});
```

`collection`：データを保存するコレクションを指定する。  
`addDoc`：そのコレクションにデータを1件追加する。  
`serverTimestamp`：Firestoreのサーバー時刻を記録する。  
`.then()`：保存が成功したときの処理。  
`.catch()`：保存が失敗したときの処理。

## 3. メッセージを表示する

Firestoreの `messages` を送信日時の古い順に並べ、最初の読み込み時とデータに変化があったときに画面を更新する。

```javascript
// メッセージを表示する場所を取得
const messageList = document.getElementById("messageList");

// messagesを送信日時の古い順に並べる
const messagesQuery = query(collection(db, "messages"), orderBy("createdAt", "asc"));

// 最初の読み込み時と、messagesに変化があったときに処理を実行する
onSnapshot(messagesQuery, function (snapshot) {
    // いったん表示を空にする
    messageList.textContent = "";

    // メッセージを1件ずつ取り出す
    snapshot.forEach(function (doc) {
        const message = doc.data();

        // メッセージ1件分の入れ物を作る
        const messageItem = document.createElement("div");
        messageItem.classList.add("messageItem");

        // アイコン画像を作る
        const img = document.createElement("img");
        img.src = "img/" + message.icon + ".png";
        img.alt = "アイコン";

        // 名前と本文をまとめる入れ物を作る
        const messageContent = document.createElement("div");
        const name = document.createElement("span");
        name.textContent = message.userName;
        const p = document.createElement("p");
        p.textContent = message.text;

        // 名前、本文、アイコンを入れ物に追加する
        messageContent.appendChild(name);
        messageContent.appendChild(p);
        messageItem.appendChild(img);
        messageItem.appendChild(messageContent);
        messageList.appendChild(messageItem);
    });

    // メッセージ欄を一番下までスクロールする
    messageList.scrollTop = messageList.scrollHeight;
});
```

`doc.data()`：Firestoreから取り出した1件のデータを、`message` という箱に入れる。  
`message.icon`：`message` に入っているオブジェクトから、`icon` という項目の値を取り出す。  
`img.src`：画像の保存場所を指定する。たとえば `icon` が `cheese` のときは `img/cheese.png` になる。  
`img.alt`：画像を読み込めないときや、画面を読み上げるときの説明を設定する。

### 4. アイコンと吹き出しを縦方向の中央に揃える

名前と本文は `div` で囲んでいる。アイコンを「名前と本文を合わせた箱」ではなく、吹き出し自体の中央に揃えたい。

```text
messageItem
├── アイコン
└── div（名前と本文をまとめる箱）
    ├── 名前
    └── 吹き出し
```

そこで、`display: contents` を指定する。HTMLの構造はそのままで、配置するときは中身を親の `messageItem` に直接入っているように扱える。

```css
.messageItem > div {
  display: contents;
}
```

`grid` を使って、名前を1行目、アイコンと吹き出しを2行目に配置する。

```text
          │ 名前
──────────┼──────────
アイコン  │ 吹き出し
```

```css
.messageItem {
  display: grid;
  grid-template-columns: 48px 1fr;
  grid-template-rows: auto auto;
  column-gap: 10px;
}

.messageItem span {
  grid-column: 2;
  grid-row: 1;
}

.messageItem img {
  grid-column: 1;
  grid-row: 2;
  align-self: center;
}

.messageItem p {
  grid-column: 2;
  grid-row: 2;
  justify-self: start;
}
```

`grid-column` と `grid-row` は、要素を置く列と行を指定する。  
`align-self: center` は、アイコンを2行目の縦中央に揃える指定。

### 5. 自分の発言を見分ける

自分の発言を右、相手の発言を左に表示するために、ユーザーを見分けるIDを使う。名前だけで比べると、同じ名前の人の発言も自分のものと判断してしまう。

```javascript
// この画面を開いているユーザーを見分けるID
const currentUserId = crypto.randomUUID();
```

`crypto.randomUUID()` は、重複しにくい文字列を作る機能。作ったIDを、送信するメッセージに一緒に保存する。

```javascript
addDoc(collection(db, "messages"), {
    userName: currentUser,
    userId: currentUserId,
    icon: currentIcon,
    text: currentMessage,
    createdAt: serverTimestamp()
})
```

今後、読み込んだメッセージの `message.userId` と `currentUserId` を比べて、自分の発言かどうかを判定する。

このIDはページを更新すると新しくなる。そのため、更新前の発言は自分のものとして判定されない。まずは画面を開いている間の発言を見分ける方法として使う。
