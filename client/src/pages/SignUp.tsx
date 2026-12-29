import { useRef, useState } from 'react'
import axios from 'axios' 
import { Link, useNavigate, } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle';
import AuthTopBar from '../components/AuthTopBar';
import { Logo } from '../Icons/Logo';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import { LockIcon, MailIcon, UserIcon } from 'lucide-react';
const Signup = () => {
    const BACKEND_URL= import.meta.env.VITE_BACKEND_URL || "";
    const [loading , setLoading] = useState(false);
    const [warning , setWarning]= useState(""); 
    const [noticeIsError, setNoticeIsError] = useState(true);
    const [verificationEmail, setVerificationEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [checkBox , setCheckBox] = useState(false);
    const usernameRef = useRef<any>("");
    const passwordRef = useRef<any>("");
    const emailRef = useRef<any>("");
    const navigate = useNavigate();

    async function signup(){
        try{
            setWarning("");
            setLoading(true);
            if (verificationEmail) {
                const res = await axios.post(`${BACKEND_URL}/auth/signup/verify`, { email: verificationEmail, otp });
                localStorage.setItem("token", res.data.token);
                navigate("/dashboard", { replace: true });
            }else{
                const name = usernameRef.current?.value?.trim().toLowerCase();
                const email = emailRef.current?.value?.trim().toLowerCase();
                const pass = passwordRef.current?.value;
                if (!name || !email || !pass) {
                    setWarning("Enter your name, email, and password.");
                    return;
                }
                const res = await axios.post(`${BACKEND_URL}/auth/signup`,{
                    name,
                    email,
                    pass    
                })
                setVerificationEmail(res.data.email || email);
                setNoticeIsError(false);
                setWarning(res.data.message || "Enter the verification code sent to your email.");
                setOtp("");
            }
        }catch(err:any){
            setWarning(err.response?.data?.message || "Something went wrong");
            setNoticeIsError(true);
        }finally{
            setLoading(false);
        }
    }

    async function resendOtp(){
        try {
            setLoading(true);
            setWarning("");
            const res = await axios.post(`${BACKEND_URL}/auth/signup/resend`, { email: verificationEmail });
            setNoticeIsError(false);
            setWarning(res.data.message);
        } catch (err: any) {
            setNoticeIsError(true);
            setWarning(err.response?.data?.message || "Could not resend the verification code.");
        } finally {
            setLoading(false);
        }
    }
  return (
    <div className='flex flex-col md:flex-row min-h-screen w-full bg-white dark:bg-gray-950'>
      <AuthTopBar />
      {/* LEFT SIDE */}
      <div className='hidden md:flex flex-col gap-3 items-center justify-center w-1/2 bg-purple-600 dark:bg-purple-800'>
        <div className='text-3xl text-white'>
          <Logo />
        </div>
        <div className='text-4xl text-white font-bold'>
          Task Flow
        </div>
        <div className='text-white text-xl font-semibold'>
           Productivity Tool
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className='w-full md:w-1/2 flex flex-col gap-8 items-center justify-center px-6 py-4 relative'>
        <div className='absolute top-4 right-4 hidden md:block'>
          <ThemeToggle />
        </div>
        <div className='relative md:w-1/2 w-full flex flex-row items-center justify-center '>
          <div className='absolute left-0 cursor-pointer '>
            <span onClick={() => navigate(-1)}>
              {/* <LeftChevron /> */}
            </span>
          </div>
          <div className='text-center text-2xl font-bold text-gray-800 dark:text-gray-100'>
            Sign Up
          </div>
        </div>

        <div className='w-full max-w-md'>
          <div className='w-full max-w-md space-y-6'>
      {!verificationEmail && <>
      <Input
        placeholder="Enter your name"
        leftIcon={<UserIcon />}
        reference={usernameRef}
      />
      <Input
        placeholder="Enter your email"
        leftIcon={<MailIcon />}
        reference={emailRef}
      />
      <Input
        variant="password"
        placeholder="Enter your password"
        leftIcon={<LockIcon />}
        reference={passwordRef}
      />
      </>}
      {verificationEmail && <>
        <p className="text-center text-sm text-gray-600 dark:text-gray-300">Enter the six-digit code sent to <strong>{verificationEmail}</strong>.</p>
        <input
          value={otp}
          onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Email verification code"
          placeholder="6-digit verification code"
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-center text-lg tracking-[0.4em] text-gray-900 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
      </>}
      {!verificationEmail && <>
      <div className='flex items-center justify-center gap-3 text-sm text-gray-600 dark:text-gray-400'>
        <input type='checkbox' className='mt-1 w-5 h-5 rounded-2xl border-gray-300' onClick={()=>setCheckBox(!checkBox)}/>
        <p>
          I agree to the Task Flow{" "}
          <span className='text-blue-500 cursor-pointer'>Terms of Service</span>{" "}
          and{" "}
          <span className='text-blue-500 cursor-pointer'>Privacy Policy</span>
        </p>
      </div>
      </>}
      {warning && <p className={`${noticeIsError ? "text-red-500" : "text-green-600 dark:text-green-400"} text-sm text-center font-medium`} role={noticeIsError ? "alert" : "status"}>{warning}</p>}
      <div>
        <Button innerText={verificationEmail ? "Verify email" : "Sign Up"} onClick={signup} loading={loading} />
      </div>
      {verificationEmail && <button type="button" onClick={resendOtp} disabled={loading} className="w-full text-center text-sm font-medium text-blue-500 disabled:opacity-50">Resend verification code</button>}
      <div className='text-center text-sm text-gray-600 dark:text-gray-400'>
        Already have an account?{" "}
        <span className='text-blue-500 font-medium cursor-pointer'>
          <Link to="/signin">Sign In</Link>
        </span>
      </div>
    </div>
        </div>
        </div>
    </div>  
  )
}

export default Signup
