import React, { useState } from 'react'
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
  CFormLabel,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser, cilPhone } from '@coreui/icons'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'

const API_URL = import.meta.env.VITE_API_URL

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    pnum: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [validated, setValidated] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    // For phone number, only allow digits
    if (name === 'pnum') {
      const numericValue = value.replace(/\D/g, '')
      setFormData({ ...formData, [name]: numericValue })
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  const isValidPassword = (password) => {
    return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@.#$!%*?&])[A-Za-z\d@.#$!%*?&]{8,}$/.test(password)
  }

  const validateForm = () => {
    const errors = []

    // Name validation
    if (!formData.name.trim()) {
      errors.push('Name is required')
    }

    // Email validation
    if (!formData.email.trim()) {
      errors.push('Email is required')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.push('Please enter a valid email address')
    }

    // In validateForm function, update phone validation:
    if (!formData.pnum.trim()) {
      errors.push('Phone number is required')
    } else if (formData.pnum.length < 12) {
      errors.push('Phone number must be at least 12 digits')
    }

    // Password validation
    if (!formData.password) {
      errors.push('Password is required')
    } else if (!isValidPassword(formData.password)) {
      errors.push(
        'Password must be at least 8 characters and include letters, numbers, and at least one special character (@.#$!%*?&)',
      )
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      errors.push('Passwords do not match')
    }

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    // Validate form
    const validationErrors = validateForm()
    if (validationErrors.length > 0) {
      setValidated(true)
      setMessage(validationErrors.map((err) => `• ${err}`).join('\n'))
      return
    }

    setLoading(true)
    setValidated(true)

    try {
      // Prepare request data
      const requestData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        pnum: formData.pnum.trim(),
        password: formData.password,
      }

      // Make API call
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      })

      // Check if response is JSON
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text()

        if (response.ok) {
          // Success but not JSON
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Registration Successful!',
            showConfirmButton: false,
            timer: 3000,
          })
          navigate('/login')
          return
        } else {
          setMessage(`Server error: ${textResponse}`)
          return
        }
      }

      const result = await response.json()

      if (response.ok) {
        if (result.requiresApproval) {
          // Show toast success for agent registration
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: 'Registration Successful!',
            text: result.message || 'Your account has been created and is pending admin approval!',
            showConfirmButton: false,
            timer: 3000,
          })
          setTimeout(() => {
            navigate('/login')
          }, 1500)
        } else {
          // Show regular alert for admin registration
          Swal.fire({
            title: 'Welcome Admin!',
            text: result.message || 'Admin account created successfully. You can now login.',
            icon: 'success',
            confirmButtonText: 'Go to Login',
            allowOutsideClick: false,
          }).then(() => {
            navigate('/login')
          })
        }
      } else {
        // Error handling - set message below form instead of SweetAlert
        let errorMessage = result.message || 'Registration failed'

        // Handle specific error cases
        if (response.status === 400) {
          if (result.errors && Array.isArray(result.errors)) {
            errorMessage = result.errors.join(', ')
          } else if (result.error) {
            errorMessage = result.error
          }
        } else if (response.status === 409) {
          errorMessage = 'User with this email already exists'
        } else if (response.status === 500) {
          errorMessage = 'Server error. Please try again later.'
        }

        setMessage(errorMessage)
      }
    } catch (error) {
      console.error('Registration error:', error)

      let errorMessage = 'An error occurred during registration.'

      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please check your internet connection.'
      } else if (error.message.includes('JSON')) {
        errorMessage = 'Server returned an invalid response.'
      }

      setMessage(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-vh-100 d-flex align-items-center bg-body position-relative py-1 py-md-0">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol xs={12} sm={10} md={8} lg={10} xl={8}>
            <CCardGroup className="shadow-lg border-0 mb-3 mb-md-0">
              <CCard className="p-3 p-md-4 p-lg-2 border-0 bg-white">
                <CCardBody className="p-0 p-md-2">
                  <CForm
                    noValidate
                    validated={validated}
                    onSubmit={handleSubmit}
                    className="needs-validation"
                  >
                    <h1 className="fs-3 fs-md-2 fs-lg-1 fw-bold text-center text-md-start mb-2 mb-md-2">
                      Register
                    </h1>
                    <p className="text-body-secondary text-center text-md-start mb-4 mb-md-5">
                      Create your account
                    </p>

                    {/* Name */}
                    <div className="mb-3">
                      <CInputGroup className="flex-nowrap">
                        <CInputGroupText className="bg-light border-end-0">
                          <CIcon icon={cilUser} className="text-primary" />
                        </CInputGroupText>
                        <CFormInput
                          name="name"
                          placeholder="Full name"
                          autoComplete="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          invalid={validated && !formData.name.trim()}
                        />
                      </CInputGroup>
                      {validated && !formData.name.trim() && (
                        <div className="text-danger small mt-1 ms-1">Please enter your name.</div>
                      )}
                    </div>

                    {/* Email */}
                    <div className="mb-3">
                      <CInputGroup className="flex-nowrap">
                        <CInputGroupText className="bg-light rounded text-primary border-end-0 ">
                          @
                        </CInputGroupText>
                        <CFormInput
                          name="email"
                          type="email"
                          placeholder="Email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          invalid={
                            validated &&
                            (!formData.email.trim() ||
                              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
                          }
                        />
                      </CInputGroup>
                      {validated &&
                        (!formData.email.trim() ||
                          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) && (
                          <div className="text-danger small mt-1 ms-1">
                            Please provide a valid email.
                          </div>
                        )}
                    </div>

                    {/* Phone Number with PhoneInput */}
                    <div className="mb-3">
                    
                      <div style={{ position: 'relative' }}>
                        <PhoneInput
                          country={'pk'}
                          value={formData.pnum}
                          onChange={(phone) => {
                            // Extract digits only for backend
                            const digitsOnly = phone.replace(/\D/g, '')
                            setFormData({ ...formData, pnum: digitsOnly })
                          }}
                          inputStyle={{
                            width: '100%', 
                            height: '38px',
                            borderRadius: '0.375rem',
                          }}
                          containerStyle={{ width: '100%' }}
                          inputClass="form-control"
                          enableSearch
                          countryCodeEditable={false}
                          placeholder="Enter phone number"
                          required
                          className="bg-light text-primary border-end-0 border-secondary"
                        />
                      </div>

                      {/* Show validation messages */}
                      {validated && !formData.pnum && (
                        <div className="text-danger small mt-1">Phone number is required</div>
                      )}
                      {validated && formData.pnum && formData.pnum.length < 12 && (
                        <div className="text-danger small mt-1">
                          Please enter a valid phone number (at least 12 digits)
                        </div>
                      )}
                    </div>

                    {/* Password */}
                    <div className="mb-3">
                      <CInputGroup className="flex-nowrap position-relative">
                        <CInputGroupText className="bg-light border-end-0">
                          <CIcon icon={cilLockLocked} className="text-primary" />
                        </CInputGroupText>
                        <CFormInput
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          placeholder="Password"
                          autoComplete="new-password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          invalid={
                            validated && (!formData.password || !isValidPassword(formData.password))
                          }
                          className="pe-5"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary bg-transparent border-0 position-absolute end-0 top-50 translate-middle-y me-3"
                          onClick={() => setShowPassword(!showPassword)}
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
                      {validated && (!formData.password || !isValidPassword(formData.password)) && (
                        <div className="text-danger small mt-1 ms-1">
                          Password must be at least 8 characters with letters, numbers, and special
                          characters.
                        </div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-3">
                      <CInputGroup className="flex-nowrap position-relative">
                        <CInputGroupText className="bg-light border-end-0">
                          <CIcon icon={cilLockLocked} className="text-primary" />
                        </CInputGroupText>
                        <CFormInput
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          placeholder="Confirm Password"
                          autoComplete="new-password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          invalid={validated && formData.password !== formData.confirmPassword}
                          className="pe-5"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary bg-transparent border-0 position-absolute end-0 top-50 translate-middle-y me-3"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          style={{ zIndex: 5, cursor: 'pointer' }}
                          aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        >
                          {showConfirmPassword ? (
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
                      {validated && formData.password !== formData.confirmPassword && (
                        <div className="text-danger small mt-1 ms-1">Passwords must match.</div>
                      )}
                    </div>

                    {/* Password Requirements - responsive */}
                    {formData.password && !isValidPassword(formData.password) && (
                      <div className="alert alert-warning p-2 p-md-3 mb-3">
                        <small className="d-block">
                          <strong className="d-block mb-1">Password must contain:</strong>
                          <div className="row">
                            <div className="col-6 col-md-12 col-lg-6">• At least 8 characters</div>
                            <div className="col-6 col-md-12 col-lg-6">• At least one letter</div>
                            <div className="col-6 col-md-12 col-lg-6">• At least one number</div>
                            <div className="col-6 col-md-12 col-lg-6">
                              • At least one special character (@.#$!%*?&)
                            </div>
                          </div>
                        </small>
                      </div>
                    )}

                    {/* Message display area */}
                    {message && (
                      <div className="mt-3">
                        <div
                          className={`alert ${
                            message.includes('successful') || message.includes('approved')
                              ? 'alert-success'
                              : 'alert-danger'
                          } p-2 p-md-3 mb-0`}
                        >
                          {message.split('\n').map((line, index) => (
                            <small key={index} className="d-block">
                              {line}
                            </small>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="d-grid mt-3">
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
                            Creating Account...
                          </>
                        ) : (
                          'Create Account'
                        )}
                      </CButton>
                    </div>

                    <div className="d-block d-md-none">
                      <hr className="my-4" />
                    </div>
                  </CForm>
                </CCardBody>
              </CCard>

              {/* Right-side blue card - Hidden on mobile, visible on md and up */}
              <CCard
                className="d-none d-md-flex text-white bg-primary border-0 rounded-end"
                style={{
                  minHeight: 'auto',
                  background: 'linear-gradient(135deg, #321fdb 0%, #1f1498 100%)',
                }}
              >
                <CCardBody className="d-flex flex-column justify-content-center p-4 p-lg-5">
                  <div className="text-center text-md-start">
                    <h2 className="fs-4 fs-lg-3 fw-bold mb-3">Have an Account?</h2>
                    <p className="mb-4 opacity-90" style={{ fontSize: '0.95rem' }}>
                      Already have an account? Click below to login to your dashboard!
                    </p>
                    <div className="d-flex justify-content-center justify-content-md-start">
                      <Link to="/login" className="text-decoration-none">
                        <CButton
                          color="light"
                          className="px-4 py-2 fw-medium shadow-sm"
                          style={{
                            color: '#321fdb',
                            transition: 'all 0.3s ease',
                            fontSize: '0.9rem',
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
                          Login Now
                        </CButton>
                      </Link>
                    </div>
                  </div>

                  <div className="mt-4 mt-lg-5 d-none d-lg-block">
                    <div className="d-flex align-items-center mb-3">
                      <div className="bg-white rounded-circle p-2 me-3">
                        <CIcon
                          icon={cilLockLocked}
                          className="text-primary"
                          style={{ width: '20px', height: '20px' }}
                        />
                      </div>
                      <div>
                        <small className="opacity-90">Secure registration process</small>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div className="bg-white rounded-circle p-2 me-3">
                        <CIcon
                          icon={cilUser}
                          className="text-primary"
                          style={{ width: '20px', height: '20px' }}
                        />
                      </div>
                      <div>
                        <small className="opacity-90">Quick admin approval</small>
                      </div>
                    </div>
                  </div>
                </CCardBody>
              </CCard>
            </CCardGroup>

            {/* Mobile Login Card - Visible only on mobile */}
            <CCard className="d-block d-md-none mt-4 text-white bg-primary border-0 shadow">
              <CCardBody className="p-4 text-center">
                <h3 className="fs-5 fw-bold mb-2">Have an Account?</h3>
                <p className="mb-3 opacity-90" style={{ fontSize: '0.85rem' }}>
                  Already have an account? Click below to login to your dashboard!
                </p>
                <Link to="/login" className="d-inline-block">
                  <CButton
                    color="light"
                    className="px-4 py-2 fw-medium"
                    style={{
                      color: '#321fdb',
                      fontSize: '0.85rem',
                    }}
                  >
                    Login Now
                  </CButton>
                </Link>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Register
