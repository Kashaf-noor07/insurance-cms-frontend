import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CToaster,
  CToast,
  CToastBody,
  CToastHeader,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser, cilPhone, cilHome } from '@coreui/icons'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid'
import { FaSave, FaSpinner } from 'react-icons/fa'
import axios from 'axios'
import Swal from 'sweetalert2'

const API_URL = import.meta.env.VITE_API_URL

const Login = () => {
  const [showLoginForm, setShowLoginForm] = useState(true) 
  const [formData, setFormData] = useState({ 
    // Login data
    email: '', 
    password: '',
    // signup data
    name: '',

     password: '',
    confirmPassword: '',
    pnum: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [validated, setValidated] = useState(false)
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()

 

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // ============ LOGIN HANDLER ============
 // ============ LOGIN HANDLER ============
const handleLoginSubmit = async (e) => {
  const form = e.currentTarget
  e.preventDefault()
  
  if (form.checkValidity() === false) {
    e.stopPropagation()
    setValidated(true)
    return
  }

  setValidated(true)
  setLoading(true)
  setMsg('')

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password
      }),
    })

    const data = await res.json()

    if (res.ok) {
      
      // Store token and user info
      localStorage.setItem('token', data.token || data.data?.token)
      localStorage.setItem('userId', data.user?.id || data.data?.user?.id)
      localStorage.setItem('role', data.user?.role || data.data?.user?.role)
      localStorage.setItem('name', data.user?.name || data.data?.user?.name || 'User')
      
      // Store additional user info
      const userInfo = {
        id: data.user?.id || data.data?.user?.id,
        email: data.user?.email || data.data?.user?.email,
        role: data.user?.role || data.data?.user?.role,
        name: data.user?.name || data.data?.user?.name,
        isApproved: data.user?.isApproved || data.data?.user?.isApproved,
        isUserActive: data.user?.isUserActive || data.data?.user?.isUserActive,
        status: data.user?.status || data.data?.user?.status
      }
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
      
      // Redirect based on role
      const role = data.user?.role || data.data?.user?.role
      if (role === 'admin') {
        navigate('/admin/dashboard')
      } else {
        navigate('/agent/dashboard')
      }
    } else {
      // Handle error with SweetAlert2
      let title = 'Login Failed'
      let text = data.message || data.error || 'Invalid credentials'
      let icon = 'error'
      
      if (res.status === 403) {
        if (data.code === 'ACCOUNT_PENDING') {
          title = 'Account Pending'
          text = 'Your account is waiting for admin approval. Please contact administrator.'
          icon = 'warning'
        } else if (data.code === 'ACCOUNT_SUSPENDED') {
          title = 'Account Suspended'
          text = 'Your account has been suspended. Please contact administrator for assistance.'
          icon = 'error'
        } else if (data.details) {
          if (!data.details.isApproved && !data.details.isUserActive) {
            title = 'Account Disabled'
            text = 'Your account is not approved and has been suspended. Please contact administrator.'
          } else if (!data.details.isApproved) {
            title = 'Not Approved'
            text = 'Your account is not approved yet. Please wait for admin approval.'
          } else if (!data.details.isUserActive) {
            title = 'Account Suspended'
            text = 'Your account is currently suspended. Please contact administrator.'
          }
        }
      } else if (res.status === 401) {
        title = 'Invalid Credentials'
        text = 'Please check your email and password and try again.'
      } else if (res.status === 404) {
        title = 'User Not Found'
        text = 'No account found with this email address.'
      }
      
      // await Swal.fire({
      //   title,
      //   text,
      //   icon,
      //   confirmButtonText: 'OK',
      //   confirmButtonColor: '#3085d6'
      // })
      
      // Also set message for form display
      setMsg(text)
    }
  } catch (err) {
    console.error('Login error:', err)
    
    await Swal.fire({
      title: 'Network Error',
      text: 'Unable to connect to server. Please check your internet connection and try again.',
      icon: 'error',
      confirmButtonText: 'OK'
    })
    
    setMsg('Network error. Please try again.')
  } finally {
    setLoading(false)
  }
}


const handleInvitationSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget

    // Validate form
    if (form.checkValidity() === false) {
        e.stopPropagation()
        setValidated(true)
        return
    }

    // Additional validation
    const validationErrors = []
    
    if (!formData.name?.trim()) {
        validationErrors.push('Name is required')
    }
    
    if (!formData.inviteEmail?.trim()) {
        validationErrors.push('Email is required')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.inviteEmail)) {
        validationErrors.push('Please enter a valid email')
    }
    
  
    
    if (!formData.pnum?.trim()) {
        validationErrors.push('Phone number is required')
    } else if (!/^\d{10,}$/.test(formData.pnum.replace(/\D/g, ''))) {
        validationErrors.push('Please enter a valid phone number (at least 10 digits)')
    }

    if (validationErrors.length > 0) {
        e.stopPropagation()
        setValidated(true)
        Swal.fire({
            icon: 'warning',
            title: 'Validation Error',
            html: validationErrors.map(err => `<p>• ${err}</p>`).join(''),
            confirmButtonText: 'OK'
        })
        return
    }

    setValidated(true)
    setLoading(true)

    try {
        const response = await axios.post(`${API_URL}/invitation/add-agent-form`, {
            name: formData.name.trim(),
            email: formData.inviteEmail.trim().toLowerCase(),
            
            pnum: formData.pnum.trim()
        }, {
            headers: { 'Content-Type': 'application/json' },
        })

        if (response.data.success) {
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Success!',
                text: response.data.message || 'Agent invitation sent successfully!',
                showConfirmButton: false,
                timer: 3000,
            })

            // Reset form
            setFormData({
                ...formData,
                name: '',
                inviteEmail: '',
               
                pnum: ''
            })

            // Reset validation
            setValidated(false)
            
            // Optional: Clear form visually
            e.target.reset()

        } else {
            // Handle API response error (success: false)
            Swal.fire({
                icon: "error",
                title: "Submission Failed",
                text: response.data.message || "Failed to submit agent request",
                confirmButtonText: 'OK'
            });
        }

    } catch (err) {
        console.error('Submission error:', err)
        
        let errorMessage = "Something went wrong. Please try again."
        
        if (err.response) {
            // Server responded with error status
            errorMessage = err.response.data?.message || 
                          err.response.data?.error || 
                          `Server error: ${err.response.status}`
        } else if (err.request) {
            // Request was made but no response
            errorMessage = "Network error. Please check your internet connection."
        }
        
        Swal.fire({
            icon: "error",
            title: "Error",
            text: errorMessage,
            confirmButtonText: "OK"
        });
        
    } finally {
        setLoading(false)
    }
}
  // Blue card content based on current form
  const getBlueCardContent = () => {
    if (showLoginForm) {
      // When showing login form, blue card shows invitation info
      return (
        <div className="text-center">
          <h2 className="fw-semibold">Create Account</h2>
          <p className="mt-4">
            New here? Submit your details to request access from the Admin!
          </p>
          <CButton 
            className="mt-3 bg-light text-primary signup-btn" 
            active 
            onClick={() => setShowLoginForm(false)}
          >
            Request Access
          </CButton>
        </div>
      )
    } else {
      // When showing invitation form, blue card shows login info
      return (
        <div className="text-center">
          <h2 className="fw-semibold">Already Have Account?</h2>
          <p className="mt-4">
            Welcome back! Login to access your dashboard and manage your account.
          </p>
          <CButton 
            className="mt-3 bg-light text-primary signup-btn" 
            active 
            onClick={() => setShowLoginForm(true)}
          >
            Login Here
          </CButton>
        </div>
      )
    }
  }

  return (
    <div className="min-vh-100 d-flex flex-row align-items-center position-relative">
      <CContainer className="position-relative">
        <CRow className="justify-content-center">
          <CCol md={8}>
            <CCardGroup>
              {/* Left Card - Dynamic Content */}
              <CCard className="p-4 shadow-lg border-0">
                <CCardBody>
                  {showLoginForm ? (
                    // ============ LOGIN FORM ============
                    <>
                      <h1>Login</h1>
                      <p className="text-body-secondary">Sign in to your account</p>
                      
                      <CForm
                        noValidate
                        validated={validated}
                        onSubmit={handleLoginSubmit}
                        className="needs-validation"
                      >
                        {/* Email */}
                        <CInputGroup className="mb-3 position-relative">
                          <CInputGroupText>
                            @
                          </CInputGroupText>
                          <CFormInput
                            type="email"
                            name="email"
                            placeholder="Email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            feedbackInvalid="Please enter a valid email."
                            tooltipFeedback
                          />
                        </CInputGroup>

                        {/* Password */}
                        <CInputGroup className="mb-4 position-relative has-validation">
                          <CInputGroupText>
                            <CIcon icon={cilLockLocked} />
                          </CInputGroupText>
                          <CFormInput
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            placeholder="Password"
                            autoComplete="current-password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            feedbackInvalid="Please enter your password."
                            tooltipFeedback
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                              background: 'none',
                              border: 'none',
                              position: 'absolute',
                              right: '10px',
                              top: '8px',
                              color: '#6b7280',
                            }}
                          >
                            {showPassword ? (
                              <EyeSlashIcon className="h-5 text-secondary w-5"style={{ width: "20px", height: "20px" }} />
                            ) : (
                              <EyeIcon className="h-5 text-primary w-5"style={{ width: "20px", height: "20px" }} />
                            )}
                          </button>
                        </CInputGroup>

                        {/* Message */}
                        {msg && (
                          <p
                            className={`text-center small ${
                              msg.includes('success') ? 'text-success' : 'text-danger'
                            }`}
                          >
                            {msg}
                          </p>
                        )}

                        {/* Login Button */}
                        <CRow>
                          <CCol xs={6}>
                            <CButton color="primary" className="px-4" type="submit" disabled={loading}>
                              {loading ? 'Logging in...' : 'Login'}
                            </CButton>
                          </CCol>
                          <CCol xs={6} className="text-right">
                            {/* <Link to="/forget-password"> */}
                            <Link to="/register">
                              <CButton color="link" className="px-0">
                                Forgot password?
                              </CButton>
                            </Link>
                          </CCol>
                        </CRow>
                      </CForm>
                    </>
                  ) : (
                    // ============ INVITATION FORM ============
                    <>
                      <h1>Request Access</h1>
                      <p className="text-body-secondary">Submit your details for agent invitation</p>
                      
                      <CForm
                        noValidate
                        validated={validated}
                        onSubmit={handleInvitationSubmit}
                        className="needs-validation"
                      >
                      
                          
                            <CInputGroup className="mb-3">
                              <CInputGroupText>
                                <CIcon icon={cilUser} />
                              </CInputGroupText>
                              <CFormInput
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                feedbackInvalid="Please enter your name."
                              />
                            </CInputGroup>
                         

                        
                            <CInputGroup className="mb-3">
                              <CInputGroupText>
                             @
                              </CInputGroupText>
                              <CFormInput
                                type="email"
                                name="inviteEmail"
                                placeholder="Email"
                                value={formData.inviteEmail}
                                onChange={handleChange}
                                required
                                feedbackInvalid="Please enter a valid email."
                              />
                            </CInputGroup>
                        
                       

                      
                            <CInputGroup className="mb-3">
                              <CInputGroupText>
                                <CIcon icon={cilPhone} />
                              </CInputGroupText>
                              <CFormInput
                                type="number"
                                name="pnum"
                                placeholder="Phone Number"
                                value={formData.pnum}
                                onChange={handleChange}
                                required
                                feedbackInvalid="Please enter phone number."
                              />
                            </CInputGroup>
                         
                      

                        {/* Submit Button */}
                        <CRow>
                          <CCol xs={12} className="text-center">
                            <CButton 
                              color="primary" 
                              type="submit" 
                              disabled={loading} 
                              className="px-4"
                            >
                              {loading ? (
                                <>
                                  <FaSpinner className="me-2 fa-spin" /> Sending...
                                </>
                              ) : (
                                <>
                                  <FaSave className="me-2" /> Submit Request
                                </>
                              )}
                            </CButton>
                          </CCol>
                        </CRow>
                      </CForm>
                    </>
                  )}
                </CCardBody>
              </CCard>

              {/* Right Blue Card - Dynamic Content */}
              <CCard className="text-white bg-primary py-5" style={{ width: '44%' }}>
                <CCardBody className="text-center d-flex align-items-center justify-content-center">
                  {getBlueCardContent()}
                </CCardBody>
              </CCard>
            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>

      <CToaster placement="top-end">{toast}</CToaster>
    </div>
  )
}

export default Login


// import React, { useState, useEffect } from 'react'
// import {
//   CButton,
//   CCard,
//   CCardBody,
//   CCardGroup,
//   CCol,
//   CContainer,
//   CForm,
//   CFormInput,
//   CInputGroup,
//   CInputGroupText,
//   CRow,
// } from '@coreui/react'
// import CIcon from '@coreui/icons-react'
// import { cilLockLocked, cilUser } from '@coreui/icons'
// import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid'
// import { Link, useNavigate } from 'react-router-dom'
// import { useLocation } from 'react-router-dom'
// import Swal from 'sweetalert2'

// const API_URL = import.meta.env.VITE_API_URL

// const Register = () => {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//   })
//   const [showPassword, setShowPassword] = useState(false)
//   const [showConfirm, setShowConfirm] = useState(false)
//   const [message, setMessage] = useState('')
//   const [loading, setLoading] = useState(false)
//   const [validated, setValidated] = useState(false)
//   const navigate = useNavigate()
//   const location = useLocation()
//   const token = new URLSearchParams(location.search).get('token')

//   useEffect(() => {
//     if (!token) return

//     const verifyToken = async () => {
//       try {
//         const res = await fetch(`${API_URL}/invitation/verify-invite-token`, {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({ token }),
//         })

//         const data = await res.json()

//         if (data.valid) {
//           setFormData((prev) => ({
//             ...prev,
//             email: data.email,
//           }))
//         } else {
//           setMessage(data.message || 'Invalid or expired link')
//         }
//       } catch (e) {
//         setMessage('Token verification failed')
//       }
//     }

//     verifyToken()
//   }, [token])

//   const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

//   const isValidPassword = (password) => /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@.#$!%*?&])[A-Za-z\d@.#$!%*?&]{8,}$/.test(password)

// const handleSubmit = async (e) => {
//   e.preventDefault();
//   const form = e.currentTarget;

//   // === VALIDATION === 
//   if (form.checkValidity() === false) {
//     e.stopPropagation();
//     setValidated(true);
     
//     // Check for password mismatch
//     if (formData.password !== formData.confirmPassword) {
//       setMessage('Passwords do not match.');
//     } else {
//       setMessage('Please fill all required fields correctly.');
//     }
//     return;
//   }

//   // Additional password validation
//   if (formData.password !== formData.confirmPassword) {
//     e.stopPropagation();
//     setValidated(true);
//     setMessage('Passwords do not match.');
//     return;
//   }

//   setValidated(true);
//   setLoading(true);
//   setMessage('');

//   try {
//     const response = await fetch(`${API_URL}/auth/signup`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         ...formData,
//         token,
//       }),
//     });

//     const result = await response.json();

//     if (response.ok) {
 
//       const successMessage = result.message || result.success 
//         ? `Account created successfully! ${result.requiresApproval ? 'Awaiting admin approval.' : ''}`
//         : 'Registration successful!';
      
   
//       Swal.fire({
//           toast: true,
//           position: 'top-end',
//           icon: 'success',
//           title: 'Registered successfully!',
//           showConfirmButton: false,
//           timer: 3000,
//           timerProgressBar: true,
//         })

   

//       // If user is auto-approved (admin) and token is returned
//       if (result.data?.token && !result.requiresApproval) {
//         localStorage.setItem('token', result.data.token);
//         localStorage.setItem('userInfo', JSON.stringify(result.data.user || result.data));
        
//         setTimeout(() => {
//           navigate('/dashboard');
//         }, 1500);
//       } else {
//         // For agents needing approval
//         setTimeout(() => {
//           navigate('/login');
//         }, 2000);
//       }
      
//     } else {
//       // Error handling
//       let errorMessage = result.message || result.error || 'Registration failed';
      
//       // Handle specific error cases
//       if (response.status === 400 || response.status === 409) {
//         if (result.errors && Array.isArray(result.errors)) {
//           errorMessage = result.errors.join(', ');
//         } else if (result.details) {
//           errorMessage = result.details;
//         }
//       } else if (response.status === 403) {
//         errorMessage = 'Admin already exists. Please contact system administrator.';
//       }

//       setMessage(errorMessage);
      
//       // Show error alert
//       Swal.fire({
//         title: 'Registration Failed',
//         text: errorMessage,
//         icon: 'error',
//         confirmButtonText: 'OK',
//         confirmButtonColor: '#3085d6'
//       });
//     }
//   } catch (err) {
//     console.error('Signup error:', err);
    
//     const errorMsg = err.message.includes('Failed to fetch') 
//       ? 'Network error. Please check your internet connection.'
//       : 'An unexpected error occurred. Please try again.';
    
//     setMessage(errorMsg);
    
//     Swal.fire({
//       title: 'Error',
//       text: errorMsg,
//       icon: 'error',
//       confirmButtonText: 'OK'
//     });
//   } finally {
//     setLoading(false);
//   }
// };


//   // const handleSubmit = async (e) => {
//   //   e.preventDefault()
//   //   const form = e.currentTarget

//   //   if (form.checkValidity() === false || formData.password !== formData.confirmPassword) {
//   //     e.stopPropagation()
//   //     setValidated(true)
//   //     if (formData.password !== formData.confirmPassword) setMessage('Passwords do not match.')
//   //     return
//   //   }

//   //   setValidated(true)
//   //   setLoading(true)
//   //   setMessage('')

//   //   try {
//   //     const response = await fetch(`${API_URL}/auth/signup`, {
//   //       method: 'POST',
//   //       headers: { 'Content-Type': 'application/json' },
//   //       body: JSON.stringify({
//   //         ...formData,
//   //         token,
//   //       }),
//   //     })

//   //     const result = await response.json()
//   //     setMessage(result.message || result.error)
//   //     if (result.message && result.message.includes('User registered successfully'))
//   //       navigate('/loginn')
//   //   } catch (err) {
//   //     setMessage('Error: ' + err.message)
//   //   } finally {
//   //     setLoading(false)
//   //   }
//   // }

//   return (
//     <div className="min-vh-100 d-flex flex-row align-items-center position-relative bg-body-tertiary">
//       <CContainer className="position-relative">
//         <CRow className="justify-content-center">
//           <CCol md={8}>
//             <CCardGroup>
//               {/* Left form card */}
//               <CCard className="p-4 shadow-lg border-0">
//                 <CCardBody>
//                   <CForm
//                     noValidate
//                     validated={validated}
//                     onSubmit={handleSubmit}
//                     className="needs-validation"
//                   >
//                     <h1>Register</h1>
//                     <p className="text-body-secondary">Create your account</p>

//                     {/* Name */}
//                     <CInputGroup className="mb-3 position-relative">
//                       <CInputGroupText>
//                         <CIcon icon={cilUser} />
//                       </CInputGroupText>
//                       <CFormInput
//                         name="name"
//                         placeholder="Full name"
//                         autoComplete="username"
//                         value={formData.name}
//                         onChange={handleChange}
//                         required
//                         feedbackInvalid="Please enter your name."
//                         tooltipFeedback
//                         style={{ textTransform: 'capitalize' }}
//                       />
//                     </CInputGroup>

//                     {/* Email */}
//                     <CInputGroup className="mb-3 position-relative">
//                       <CInputGroupText>@</CInputGroupText>
//                       <CFormInput
//                         name="email"
//                         placeholder="Email"
//                         value={formData.email}
//                         disabled={!!token}
//                         required
//                         type="email"
//                         feedbackInvalid="Please provide a valid email."
//                         tooltipFeedback
//                       />
//                     </CInputGroup>

//                     <CInputGroup className="mb-3 position-relative has-validation">
//                       <CInputGroupText>
//                         <CIcon icon={cilLockLocked} />
//                       </CInputGroupText>

//                       <CFormInput
//                         type={showPassword ? 'text' : 'password'}
//                         name="password"
//                         placeholder="Password"
//                         value={formData.password}
                      
//                          onChange={handleChange}
//                         required
//                         feedbackInvalid="Please enter a password."
//                         tooltipFeedback
//                       />

//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         style={{
//                           background: 'none',
//                           border: 'none',
//                           position: 'absolute',
//                           right: '12px',
//                           top: '6px',
//                           cursor: 'pointer',
//                           zIndex: 10,
//                         }}
//                       >
//                         {showPassword ? (
//                           <EyeSlashIcon className="h-5 w-5 text-secondary"style={{ width: "20px", height: "20px" }} />
//                         ) : (
//                           <EyeIcon className="h-5 w-5 text-primary"style={{ width: "20px", height: "20px" }} />
//                         )}
//                       </button>
//                     </CInputGroup>


//                     {/* Confirm Password */}
//                     <CInputGroup className="mb-3 position-relative has-validation">
//                       <CInputGroupText>
//                         <CIcon icon={cilLockLocked} />
//                       </CInputGroupText>
//                       <CFormInput
//                        type={showPassword ? 'text' : 'password'}
//                         name="confirmPassword"
//                         placeholder="Confirm Password"
//                         autoComplete="new-password"
//                         value={formData.confirmPassword}
//                         onChange={handleChange}
//                         required
//                         feedbackInvalid="Passwords must match."
//                         tooltipFeedback
//                       />
//                         <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         style={{
//                           background: 'none',
//                           border: 'none',
//                           position: 'absolute',
//                           right: '12px',
//                           top: '6px',
//                           cursor: 'pointer',
//                           zIndex: 10,
//                         }}
//                       >
//                         {showPassword ? (
//                           <EyeSlashIcon className="h-5 w-5 text-secondary"style={{ width: "20px", height: "20px" }} />
//                         ) : (
//                           <EyeIcon className="h-5 w-5 text-primary"style={{ width: "20px", height: "20px" }} />
//                         )}
//                       </button>
                   
//                     </CInputGroup>

//                     {/* Password validation message */}
//                     {formData.password && !isValidPassword(formData.password) && (
//                       <span className="text-danger mt-1 d-block">
//                         Password must be at least 8 characters and include letters, numbers and at least one special character.
//                       </span>
//                     )}
//                     {message && <p className="text-center text-danger mt-3 small">{message}</p>}
//                     {/* Submit Button */}
//                     <div className="d-grid">
//                       <CButton color="primary" type="submit" disabled={loading}>
//                         {loading ? 'Creating Account...' : 'Create Account'}
//                       </CButton>
//                     </div>

//                     {/* Already have account */}
//                     <div className="mt-2 text-center">
//                       <p className="mb-0">
//                         Already have an account?{' '}
//                         <Link
//                           to="/login"
//                           className="fw-semibold text-primary text-decoration-underline"
//                         >
//                           Log in
//                         </Link>
//                       </p>
//                     </div>

//                     {/* Message */}
//                   </CForm>
//                 </CCardBody>
//               </CCard>

//               {/* Right-side blue card */}
//               <CCard className="text-white bg-primary py-5" style={{ width: '44%' }}>
//                 <CCardBody className="text-center">
//                   <div>
//                     <h2 className="fw-semibold">Have Account?</h2>
//                     <p className="mt-4">
//                       {' '}
//                       Already have an account? Click below to login into Dashboard!
//                     </p>
//                     <Link to="/login">
//                       <CButton className="mt-4 bg-light signup-btn" active tabIndex={-1}>
//                         Login
//                       </CButton>
//                     </Link>
//                   </div>
//                 </CCardBody>
//               </CCard>
//             </CCardGroup>
//           </CCol>
//         </CRow>
//       </CContainer>
//     </div>
//   )
// }

// export default Register
