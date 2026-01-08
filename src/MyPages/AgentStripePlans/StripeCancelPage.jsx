// SubscriptionCancel.jsx
import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CButton,
} from '@coreui/react'
import { FaTimesCircle, FaArrowLeft, FaRedo } from 'react-icons/fa'

const SubscriptionCancel = () => {
  const navigate = useNavigate()

  return (
    <CContainer className="py-5">
      <CRow className="justify-content-center">
        <CCol md={8} lg={6}>
          <CCard className="shadow-lg border-0">
            <CCardBody className="text-center p-5">
              <div className="mb-4">
                <FaTimesCircle className="text-warning" size={80} />
              </div>
              
              <h1 className="mb-3 text-warning">Payment Cancelled</h1>
              
              <p className="text-muted mb-4 fs-5">
                Your subscription payment was cancelled. No charges have been made to your account.
              </p>

              <div className="mb-4 p-3 bg-light rounded">
                <p className="mb-0">
                  If you experienced any issues during checkout, please try again or contact our support team for assistance.
                </p>
              </div>

              <div className="d-flex flex-column gap-2">
                <CButton 
                  color="primary" 
                  size="lg"
                  onClick={() => navigate('/subscription')}
                >
                  <FaRedo className="me-2" />
                  Try Again
                </CButton>
                
                <CButton 
                  color="secondary" 
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                >
                  <FaArrowLeft className="me-2" />
                  Back to Dashboard
                </CButton>
              </div>

              <p className="text-muted mt-4 small mb-0">
                Need help? Contact our support team at support@yourdomain.com
              </p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  )
}

export default SubscriptionCancel