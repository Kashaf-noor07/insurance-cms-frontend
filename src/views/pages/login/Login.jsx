import React, { useState } from 'react'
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
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser } from '@coreui/icons'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid'
import Swal from 'sweetalert2'

const API_URL = import.meta.env.VITE_API_URL

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [validated, setValidated] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    // Clear message when user starts typing
    setMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    // Basic validation
    if (!formData.email || !formData.password) {
      setValidated(true)
      setMessage('Please enter both email and password.')
      return
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setValidated(true)
      setMessage('Please enter a valid email address.')
      return
    }

    setLoading(true)
    setValidated(true)

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        localStorage.setItem('token', result.token || result.data?.token)
        const userInfo = {
          id: result.data?.user?.id,
          name: result.data?.user?.name,
          email: result.data?.user?.email,
          role: result.data?.user?.role,
          isApproved: result.data?.user?.isApproved,
          isUserActive: result.data?.user?.isUserActive,
          status: result.data?.user?.status,
        }
        
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        localStorage.setItem('role', result.data?.user?.role)

        // Show success message
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Login Successful!',
          showConfirmButton: false,
          timer: 2000,
        })

        // Navigate to dashboard
        setTimeout(() => {
          navigate('/dashboard')
        }, 1000)
      } else {
        // Error handling based on your API response structure
        let errorTitle = 'Login Failed'
        let errorMessage = result.message || result.error || 'Invalid credentials'
        let icon = 'error'

        // Handle specific error cases from your API
        if (response.status === 403) {
          switch (result.code) {
            case 'ACCOUNT_STATUS_PENDING':
              errorTitle = 'Account Pending Approval'
              errorMessage = result.message || 'Your account is waiting for admin approval.'
              icon = 'info'
              break
            case 'ACCOUNT_STATUS_DENIED':
              errorTitle = 'Account Denied'
              errorMessage = result.message || 'Your account registration has been denied.'
              break
            case 'ACCOUNT_STATUS_SUSPENDED':
              errorTitle = 'Account Suspended'
              errorMessage = result.message || 'Your account has been suspended.'
              break
            case 'ACCOUNT_NOT_APPROVED':
              errorTitle = 'Account Not Approved'
              errorMessage = result.message || 'Your account requires admin approval.'
              icon = 'warning'
              break
            case 'ACCOUNT_DEACTIVATED':
              errorTitle = 'Account Deactivated'
              errorMessage = result.message || 'Your account has been deactivated.'
              break
            default:
              errorTitle = 'Access Denied'
              errorMessage = result.message || 'You do not have permission to login.'
          }
        } else if (response.status === 401) {
          errorTitle = 'Invalid Credentials'
          errorMessage = 'Please check your email and password.'
        } else if (response.status === 400) {
          errorTitle = 'Validation Error'
          errorMessage = result.errors?.join(', ') || result.details || 'Please check your input.'
        } else if (response.status === 404) {
          errorTitle = 'User Not Found'
          errorMessage = 'No account found with this email address.'
        }

        setMessage(errorMessage)
      }
    } catch (error) {
      console.error('Login error:', error)

      let errorMessage = 'Network error. Please check your internet connection.'
      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please try again later.'
      }

      setMessage(errorMessage)

      Swal.fire({
        title: 'Connection Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
      })
    } finally {
      setLoading(false)
    }
  }

return (
  <div className="min-vh-100 d-flex align-items-center bg-body position-relative">
    <CContainer>
      <CRow className="justify-content-center">
        <CCol xs={12} sm={10} md={8} lg={10} xl={8}>
          <CCardGroup className="shadow-lg border-0">
            <CCard className="p-3 p-md-4 p-lg-5 border-0 bg-white">
              <CCardBody className="p-0 p-md-2">
                <CForm
                  noValidate
                  validated={validated}
                  onSubmit={handleSubmit}
                  className="needs-validation"
                >
                  <h1 className="fs-3 fs-md-2 fs-lg-1 fw-bold text-center text-md-start mb-3 mb-md-4">
                    Login
                  </h1>
                  <p className="text-body-secondary text-center text-md-start mb-4">
                    Sign in to your account
                  </p>

                  {/* Email */}
                  <div className="mb-3">
                    <CInputGroup className="flex-nowrap">
                      <CInputGroupText className="bg-light border-end-0">
                        <CIcon icon={cilUser} className="text-primary" />
                      </CInputGroupText>
                      <CFormInput
                        type="email"
                        name="email"
                        placeholder="Email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        invalid={validated && !formData.email}
                      />
                    </CInputGroup>
                    {validated && !formData.email && (
                      <div className="text-danger small mt-1 ms-1">
                        Please enter a valid email.
                      </div>
                    )}
                  </div>

                  {/* Password */}
                  <div className="mb-4">
                    <CInputGroup className="flex-nowrap position-relative">
                      <CInputGroupText className="bg-light border-end-0">
                        <CIcon icon={cilLockLocked} className="text-primary" />
                      </CInputGroupText>
                      <CFormInput
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Password"
                        autoComplete="current-password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        invalid={validated && !formData.password}
                        className="pe-5"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="btn btn-outline-secondary bg-transparent border-0 position-absolute end-0 top-50 translate-middle-y me-3"
                        style={{ zIndex: 5, cursor: 'pointer' }}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeSlashIcon
                            className="text-primary"
                            style={{ width: '20px', height: '20px' }}
                          />
                        ) : (
                          <EyeIcon
                            className="text-primary"
                            style={{ width: '20px', height: '20px' }}
                          />
                        )}
                      </button>
                    </CInputGroup>
                    {validated && !formData.password && (
                      <div className="text-danger small mt-1 ms-1">
                        Please enter your password.
                      </div>
                    )}
                  </div>

                  {/* General error message */}
                  {message && (
                    <div
                      className={`alert ${message.toLowerCase().includes('success') ? 'alert-success' : 'alert-danger'} p-2 p-md-3 mb-3`}
                      role="alert"
                    >
                      <small className="d-block">{message}</small>
                    </div>
                  )}

                  {/* Login Button */}
                  <div className="d-grid mb-3">
                    <CButton 
                      color="primary" 
                      type="submit" 
                      disabled={loading} 
                      className="py-2 py-md-3 fw-medium"
                      style={{ fontSize: '1rem' }}
                    >
                      {loading ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          Logging in...
                        </>
                      ) : (
                        'Login'
                      )}
                    </CButton>
                  </div>

                  {/* Forgot password link */}
                  <div className="text-center mb-3">
                    <Link to="/forget-password" className="text-decoration-none text-primary">
                      <small>Forgot password?</small>
                    </Link>
                  </div>

                  <div className="d-block d-md-none">
                    <hr className="my-4" />
                  </div>
                </CForm>
              </CCardBody>
            </CCard>

            {/* Right-side blue card */}
            <CCard className="d-none d-md-flex text-white bg-primary border-0 rounded-end" 
              style={{ 
                minHeight: 'auto',
                background: 'linear-gradient(135deg, #321fdb 0%, #1f1498 100%)'
              }}
            >
              <CCardBody className="d-flex flex-column justify-content-center p-4 p-lg-5">
                <div className="text-center text-md-start">
                  <h2 className="fs-4 fs-lg-3 fw-bold mb-3">Don't have an account?</h2>
                  <p className="mb-4 opacity-90" style={{ fontSize: '0.95rem' }}>
                    Create an account to request access from the Admin!
                  </p>
                  <div className="d-flex justify-content-center justify-content-md-start">
                    <Link to="/register" className="text-decoration-none">
                      <CButton 
                        color="light" 
                        className="px-4 py-2 fw-medium shadow-sm"
                        style={{ 
                          color: '#321fdb',
                          transition: 'all 0.3s ease',
                          fontSize: '0.9rem'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'translateY(-2px)'
                          e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)'
                          e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
                        }}
                      >
                        Request Access
                      </CButton>
                    </Link>
                  </div>
                </div>
                
                <div className="mt-4 mt-lg-5 d-none d-lg-block">
                  <div className="d-flex align-items-center mb-3">
                    <div className="bg-white rounded-circle p-2 me-3">
                      <CIcon icon={cilUser} className="text-primary" style={{ width: '20px', height: '20px' }} />
                    </div>
                    <div>
                      <small className="opacity-90">Quick registration process</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    <div className="bg-white rounded-circle p-2 me-3">
                      <CIcon icon={cilLockLocked} className="text-primary" style={{ width: '20px', height: '20px' }} />
                    </div>
                    <div>
                      <small className="opacity-90">Secure and private</small>
                    </div>
                  </div>
                </div>
              </CCardBody>
            </CCard>
          </CCardGroup>

          {/* Mobile Register Card */}
          <CCard className="d-block d-md-none mt-4 text-white bg-primary border-0 shadow">
            <CCardBody className="p-4 text-center">
              <h3 className="fs-5 fw-bold mb-2">Don't have an account?</h3>
              <p className="mb-3 opacity-90" style={{ fontSize: '0.85rem' }}>
                Create an account to request access from the Admin!
              </p>
              <Link to="/register" className="d-inline-block">
                <CButton 
                  color="light" 
                  className="px-4 py-2 fw-medium"
                  style={{ 
                    color: '#321fdb',
                    fontSize: '0.85rem'
                  }}
                >
                  Request Access
                </CButton>
              </Link>
            </CCardBody>
          </CCard>

          <div className="text-center mt-3 d-block d-sm-none">
            <small className="text-muted">
              Need help? Contact support@example.com
            </small>
          </div>
        </CCol>
      </CRow>
    </CContainer>
  </div>
)
}

export default Login