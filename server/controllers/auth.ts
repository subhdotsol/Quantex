import type { Request, Response } from "express";
import { BACKEND_URL, FRONTEND_URL } from "../config";
import { resendClient } from "../resend";
import { generateLinkToken, generateSessionToken, verifyToken } from "../store";

async function sendAuthEmail(
  email: string,
  type: "signup" | "signin",
  token: string
) {
  const link = `${BACKEND_URL}/api/v1/signin/post?token=${token}`;
  await resendClient.emails.send({
    from: "onboarding@resend.dev",
    to: email,
    subject:
      type === "signup" ? "Signup confirmation from Quantex" : "Signin link",
    html: `<p>Your ${type} link is: <a href="${link}">${link}</a></p>`,
  });
}

export const signup = async (req: Request, res: Response) => {
  try {
    console.log("Signup request received");
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    const token = generateLinkToken(email);
    await sendAuthEmail(email, "signup", token);

    res
      .status(200)
      .json({ message: "Kindly check your mail inbox for signup link" });
    return;
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export const signin = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const token = generateLinkToken(email);
    await sendAuthEmail(email, "signin", token);

    res
      .status(200)
      .json({ message: "Kindly check your mail inbox for signin link" });
    return;
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export const authPost = async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      return res.status(400).json({ message: "Token is invalid !!!!" });
    }

    const email = verifyToken(token);
    if (!email) {
      return res.status(400).json({ error: "Invalid/expired token" });
    }

    const sessionToken = generateSessionToken(email);
    res.cookie("auth", sessionToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    res.redirect(`${FRONTEND_URL}/dashboard`);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};
