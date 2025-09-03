import crypto from "node:crypto";
import fs from "node:fs";
    
const encryptionSecretKey=Buffer.from(process.env.ENCRYPTION_SECRET_KEY);

const IV_LENGTH=+process.env.IV_LENGTH;
export const encrypt=(data)=>{

    
    const iv=crypto.randomBytes(IV_LENGTH);
    const cipher=crypto.createCipheriv('aes-256-cbc',encryptionSecretKey,iv);
    
    let encryptedData=cipher.update(data,'utf-8','hex');
    
    encryptedData+=cipher.final('hex');
    return `${iv.toString('hex')}:${encryptedData}`;
}
export const decrypt=(data)=>{
    const [iv,encryptedData]=data.split(':');
    const binaryLikeIv=Buffer.from(iv,'hex');
    const decipher=crypto.createDecipheriv('aes-256-cbc',encryptionSecretKey,binaryLikeIv);
    let decryptedData=decipher.update(encryptedData,'hex','utf-8');
    decryptedData+=decipher.final('utf-8');
    return decryptedData;
}

if (fs.existsSync('publicKey.pem')&&fs.existsSync('privateKey.pem')){
    console.log("Keys already exist");
}
else{
    console.log("Generating keys");
    const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{
    modulusLength:2048,
    publicKeyEncoding:{
        type:'pkcs1',
        format:'pem'
    },
    privateKeyEncoding:{
        type:'pkcs1',
        format:'pem'
    }
});
fs.writeFileSync('publicKey.pem',publicKey);
fs.writeFileSync('privateKey.pem',privateKey);

}
export const asymmetricEncrypt=(data)=>{
    const publicKey=fs.readFileSync('publicKey.pem');
    const bufferdData=Buffer.from(data);
    const encryptedData=crypto.publicEncrypt({
        key:publicKey,
        padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,
        
    },
    bufferdData
);
    return encryptedData.toString('hex');
}
export const asymmetricDecrypt=(data)=>{

    const privateKey=fs.readFileSync('privateKey.pem');
    const bufferdData=Buffer.from(data,'hex');
    const decryptedData=crypto.privateDecrypt({
        key:privateKey,
        padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,
    },
   bufferdData    
);
    return decryptedData.toString('utf-8');
}


