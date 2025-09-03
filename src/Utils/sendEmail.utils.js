import nodemailer from "nodemailer";


export const sendEmail= async({
    to,
    subject,
    cc=process.env.USER_EMAIL,
    bcc=process.env.USER_EMAIL,
    content,
    attachments=[]
})=>{
    const transporter=nodemailer.createTransport({
        host:"smtp.gmail.com",
        port:465,
        secure:true,
        auth:{
            user:process.env.USER_EMAIL,
            pass:process.env.USER_PASSWORD
        }

    })

    const mailOptions= await transporter.sendMail({
        from:process.env.USER_EMAIL,
        to,
        cc,
        bcc,
        subject,
        html:content,
        attachments
    })
    console.log(mailOptions);
    return mailOptions;
}
import { EventEmitter } from "node:events";
export const eventEmitter=new EventEmitter();
eventEmitter.on("sendEmail",(args)=>{
        sendEmail(args);
});
