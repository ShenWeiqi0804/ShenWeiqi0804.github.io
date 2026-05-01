let select1 = document.getElementById("selection1");
let select2 = document.getElementById("selection2");

let content1 = document.getElementById("step1");
let content2 = document.getElementById("step2");

let pubRSA = document.getElementById("generatePubRSA");
let RSAPubKeyInput = document.getElementById("RSAPub");
let outputLabel = document.getElementById("label");

let originText = document.getElementById("originArea");
let encryptedText = document.getElementById("encryptedArea");

let RSAPriv, RSAPub, AES;

function activateSelection(num) {
    if (num == 1) {
        select1.classList = ["selection ActivatedSelection"];
        select2.className = ["selection DisctivatedSelection"];
        content2.style = "display: none;";
        content1.style = "display: block;";
    }
    else {
        select2.classList = ["selection ActivatedSelection"];
        select1.classList = ["selection DisctivatedSelection"];
        content1.style = "display: none;";
        content2.style = "display: block;";
    }
}

function generatePubRSA() {
    document.getElementById("importRSA").style = "display: none;";
    GenerateRSAKey(4096, async (keypair) => {
            RSAPub = keypair.publicKey;
            RSAPriv = keypair.privateKey;
            
            let exportedKey = await crypto.subtle.exportKey("spki", RSAPub);
            RSAPubKeyInput.value = arrayBufferToBase64(exportedKey);
            outputLabel.innerText = "这是RSA公钥，接下来请在这输入得到的AES密钥：";
            pubRSA.innerText = "导入AES密钥";
            pubRSA.onclick = importAESKey;

        }
    );
}

function GenerateAES() {
    pubRSA.style = "display: none;";
    GenerateAESKey(256, async (key) => {
        AES = key;
        RSAPub = await crypto.subtle.importKey("spki", base64ToArrayBuffer(RSAPubKeyInput.value), {
            name: "RSA-OAEP",
            hash: "SHA-256"
        },
        true,
        ["encrypt"]);
        let exported = await crypto.subtle.exportKey("raw", key);
        EncryptRSA(exported, RSAPub, (data) => {
            RSAPubKeyInput.value = arrayBufferToBase64(data);
            outputLabel.innerText = "这是AES密钥："
        })
    })
}

function importAESKey() {
    DecryptRSA(base64ToArrayBuffer(RSAPubKeyInput.value), RSAPriv, async (data) => {
        AES = await crypto.subtle.importKey("raw", data, {
            name: "AES-GCM"
        },
        true,
        ["encrypt", "decrypt"]);
        alert("完成，现在可以开始通信");
        activateSelection(2);
    })
    
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function encrypt() {
    EncryptAES(encoder.encode(originText.value), AES, (data) => {
        encryptedText.value = arrayBufferToBase64(data);
    });
}

function decrypt() {
    DecryptAES(base64ToArrayBuffer(encryptedText.value), AES, (data) => {
        originText.value = decoder.decode(data);
    });
}