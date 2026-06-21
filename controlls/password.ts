import crypto from "crypto";
import nodemailer from "nodemailer";
import User from '../models/usermodel';
import type { AsyncController } from '../services/express';
import bcrypt from 'bcrypt';
     


export const forgotPassword: AsyncController = async (req, res) => {

   try {

      const { email } = req.body;

      // نتأكد إن المستخدم موجود
      const user = await User.findOne({ email });

      if (!user) {
         return res.status(404).json({
            message: "User not found"
         });
      }

      // إنشاء توكن عشوائي
      const resetToken = crypto.randomBytes(32).toString("hex");

      // تشفير التوكن قبل تخزينه
      const hashedToken = crypto
         .createHash("sha256")
         .update(resetToken)
         .digest("hex");

      // تخزينه في الداتا بيز
    user.resetPasswordToken = hashedToken;
     user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);

      // مدة صلاحية 10 دقائق
   
      await user.save();

      // اللينك اللي هيتبعت
      const resetUrl =
         `http://localhost:5173/reset-password/${resetToken}`;

      // رسالة الإيميل
      const message = `
         Click this link to reset your password:

         ${resetUrl}
      `;

      // إرسال الإيميل
      const transporter = nodemailer.createTransport({
         service: "gmail",

         auth: {
            user: process.env.EMAIL,
            pass: process.env.EMAIL_PASS,
         },
      });

      await transporter.sendMail({
         from: process.env.EMAIL,
         to: user.email,
         subject: "Password Reset",
         text: message,
      });

      res.status(200).json({
         message: "Reset email sent", message2: resetUrl
      });

   } catch (error) {
   const message = error instanceof Error ? error.message : "Something went wrong";
   res.status(500).json({ message });
}

   
};






export const resetPassword: AsyncController = async (req, res) => {
  

   try {
      const token = req.params.token as string;

      // تشفير التوكن القادم من الرابط
      const hashedToken = crypto
         .createHash("sha256")
         .update(token)
         .digest("hex");

      // البحث عن المستخدم
      const user = await User.findOne({

         resetPasswordToken: hashedToken,

         resetPasswordExpire: {
            $gt: Date.now(),
         },

      });

      // لو التوكن غلط
      if (!user) {

         return res.status(400).json({
            message: "Invalid or expired token",
         });

      }

      const  {password}  = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);

      // تغيير الباسورد
      user.password = hashedPassword;

      // حذف بيانات الريسيت
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      // حفظ
      await user.save();

      res.status(200).json({
         message: "Password reset successful",
      });

   } catch (error) {
   const message = error instanceof Error ? error.message : "Something went wrong";
   res.status(500).json({ message });

   }

};








