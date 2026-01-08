// SubscriptionSuccess.jsx
import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CSpinner,
  CButton,
} from '@coreui/react'
import axios from 'axios'
import { FaCheckCircle, FaArrowRight } from 'react-icons/fa'

const SubscriptionSuccess = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [verified, setVerified] = useState(false)
  const [subscription, setSubscription] = useState(null)
  
  const API_URL = import.meta.env.VITE_API_URL 
  const sessionId = searchParams.get('session_id')

  useEffect(() => {
    if (sessionId) {
      verifySession()
    } else {
      setLoading(false)
    }
  }, [sessionId])

  const verifySession = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get(
        `${API_URL}/stripe/verify-session/${sessionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      if (response.data.success) {
        setVerified(true)
        setSubscription(response.data.subscription)
      }
    } catch (error) {
      console.error('Verify session error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <CContainer className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <CSpinner color="primary" />
        <span className="ms-3">Verifying your subscription...</span>
      </CContainer>
    )
  }

  return (
    <CContainer className="py-5">
      <CRow className="justify-content-center">
        <CCol md={8} lg={6}>
          <CCard className="shadow-lg border-0">
            <CCardBody className="text-center p-5">
              <div className="mb-4">
                <FaCheckCircle className="text-success" size={80} />
              </div>
              
              <h1 className="mb-3 text-success">Payment Successful!</h1>
              
              <p className="text-muted mb-4 fs-5">
                Thank you for subscribing. Your subscription has been activated successfully.
              </p>

              {verified && subscription && (
                <div className="mb-4 p-3 bg-light rounded">
                  <p className="mb-2">
                    <strong>Plan:</strong> {subscription.planName}
                  </p>
                  <p className="mb-0">
                    <strong>Status:</strong>{' '}
                    <span className="text-success text-capitalize">
                      {subscription.status}
                    </span>
                  </p>
                </div>
              )}

              <div className="d-flex flex-column gap-2">
                <CButton 
                  color="primary" 
                  size="lg"
                  onClick={() => navigate('/plans')}
                >
                  View Subscription Details
                  <FaArrowRight className="ms-2" />
                </CButton>
                
                <CButton 
                  color="secondary" 
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                >
                  Go to Dashboard
                </CButton>
              </div>

              <p className="text-muted mt-4 small mb-0">
                You will receive a confirmation email shortly with your subscription details.
              </p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  )
}

export default SubscriptionSuccess