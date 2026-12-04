//-------------------------------------------------------------------------------firebase
// // Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
// ↓ この行を追加
//collection：データを保存する場所を指定する
//addDoc：その場所にデータを1件追加する
import {
    getFirestore, collection, addDoc, onSnapshot,
    serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyALi4dC0edhTTjs2NXWNOYXw-tWnaFL0PE",
    authDomain: "line-app-afc7b.firebaseapp.com",
    projectId: "line-app-afc7b",
    storageBucket: "line-app-afc7b.firebasestorage.app",
    messagingSenderId: "417236559569",
    appId: "1:417236559569:web:9b18695ee04e26fef747f0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// ↓ この行を追加：Firestoreを使う準備
const db = getFirestore(app);

//-------------------------------------------------------------------------------名前

// ① 操作したいHTMLの部品を取得する
const userName = document.getElementById("userName");
const registerButton = document.getElementById("registerButton");
const registerScreen = document.getElementById("registerScreen");
const chatScreen = document.getElementById("chatScreen");

// ② 名前を入れておく箱を用意する
let currentUser = "";

// この画面を開いているユーザーを見分けるID
const currentUserId = crypto.randomUUID();


//-------------------------------------------------------------------------------メッセージの送信

// ① 操作したいHTMLの部品を取得する
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");

// ② メッセージを入れておく箱を用意する
let currentMessage = "";

// ③ ボタンが押されたら、入力されたメッセージを箱に入れる
sendButton.addEventListener("click", function () {
    console.log("送信ボタンが押されました");

    currentMessage = messageInput.value;

    //dbに格納するデータ一覧
    addDoc(collection(db, "messages"), {
        userName: currentUser,
        userId: currentUserId,
        icon: currentIcon, // 
        text: currentMessage,
        createdAt: serverTimestamp()
    })
        .then(function () {
            console.log("Firestoreに保存できました");

            // 保存できたら入力欄を空にする
            messageInput.value = "";
        })
        .catch(function (error) {
            console.error("保存できませんでした", error);
        });
});

//-------------------------------------------------------------------------------メッセージの表示
// メッセージを表示する場所を取得
const messageList = document.getElementById("messageList");
// messagesを送信日時の古い順に並べる
const messagesQuery = query(collection(db, "messages"), orderBy("createdAt", "asc"));

// dbのmessagesコレクションに変化があった時に{}内の処理を実行する
onSnapshot(messagesQuery, function (snapshot) {
    // いったん表示を空にする
    messageList.textContent = "";

    // メッセージを1件ずつ取り出す処理
    snapshot.forEach(function (doc) {
        const message = doc.data();

        // メッセージ1件分の入れ物を作る
        const messageItem = document.createElement("div");

        //　messageItemにclass付与
        messageItem.classList.add("messageItem");

        // 自分の発言ならさらにmineクラスをつける
        if (message.userId === currentUserId) {
            messageItem.classList.add("mine");
        }

        // <img> 要素をJavaScriptで新しく作って、`img` という箱に入れる。
        const img = document.createElement("img");
        //画像の保存場所を指定
        img.src = "img/" + message.icon + ".png";
        img.alt = "アイコン";

        //--------------------htmlを作る--------------------//
        // 名前と本文をまとめる入れ物
        const messageContent = document.createElement("div");

        // 名前を表示する要素
        const name = document.createElement("span");
        name.textContent = message.userName;

        // 本文を表示する要素
        const p = document.createElement("p");
        p.textContent = message.text;

        // 日時を表示する要素を作る
        const time = document.createElement("time");

        // 日時が取得できているときに表示する
        if (message.createdAt) {
            const date = message.createdAt.toDate();

            time.textContent = (date.getMonth() + 1) + "/" + date.getDate()
                + " " + String(date.getHours()).padStart(2, "0")
                + ":" + String(date.getMinutes()).padStart(2, "0");
        }

        // 名前と本文と時間を入れ物に入れる
        messageContent.appendChild(name);
        messageContent.appendChild(p);
        messageContent.appendChild(time);

        // 入れ物の中にアイコンと文章を入れる
        messageItem.appendChild(img);
        messageItem.appendChild(messageContent);

        // メッセージ欄に追加する
        messageList.appendChild(messageItem);
    });

    // メッセージ欄を一番下までスクロールする
    messageList.scrollTop = messageList.scrollHeight;
});




//-------------------------------------------------------------------------------選んだアイコンを箱に入れる
//選択されたアイコンを入れておく箱（変更可能）名前は37行目ですでに宣言済み
let currentIcon = "";

//選択中のアイコンのhtmlを取得する
registerButton.addEventListener("click", function () {
    currentUser = userName.value;

    // 選択されているアイコンのvalueを取得する
    currentIcon = document.querySelector('input[name="icon"]:checked').value;

    console.log(currentUser);
    console.log(currentIcon);

    //画面切り替え
    registerScreen.hidden = true; // 登録画面の「隠す設定」をオン
    chatScreen.hidden = false;   // チャット画面の「隠す設定」をオフ
});

