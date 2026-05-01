function checkAvailability() {
    if ((!crypto) || (!crypto.subtle)) return false;
    try {
        return !!(crypto.subtle.decrypt && crypto.subtle.encrypt && crypto.subtle.generateKey)
    }
    catch (e) {
        return false;
    }
}

function concatArrayBuffers(buffer1, buffer2) {
    const tmp = new Uint8Array(buffer1.byteLength + buffer2.byteLength);
    tmp.set(new Uint8Array(buffer1), 0);
    tmp.set(new Uint8Array(buffer2), buffer1.byteLength);
    return tmp.buffer;
}

function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return buffer;
}

async function GenerateRSAKey(length, callback) {
    let keypair = await crypto.subtle.generateKey({
        name: "RSA-OAEP",
        modulusLength: length,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256"
    },
    true, ["encrypt", "decrypt"]
    );
    callback(keypair);
    
}

async function GenerateAESKey(length, callback) {
    let key = await crypto.subtle.generateKey(
        {
            name: "AES-GCM",
            length: length
        },
        true,
        ["encrypt", "decrypt"]
    );
    callback(key);
}

async function EncryptAES(originalData, key, callback) {
    let iv = crypto.getRandomValues(new Uint8Array(12));
    let encryptedData = await crypto.subtle.encrypt({
        name: "AES-GCM",
        iv: iv
    }, key, originalData);
    callback(concatArrayBuffers(iv, encryptedData));
}

async function EncryptRSA(originalData, pubKey, callback) {
    let encryptedData = await crypto.subtle.encrypt("RSA-OAEP", pubKey, originalData);
    callback(encryptedData);
}

async function DecryptAES(encryptedData, key, callback) {
    let iv = encryptedData.slice(0, 12);
    let data = encryptedData.slice(12);
    let originalData = await crypto.subtle.decrypt({
        name: "AES-GCM",
        iv: iv
    }, key, data);
    callback(originalData);
}

async function DecryptRSA(encryptedData, key, callback) {
    let originalData = await crypto.subtle.decrypt("RSA-OAEP", key, encryptedData);
    callback(originalData);
}
