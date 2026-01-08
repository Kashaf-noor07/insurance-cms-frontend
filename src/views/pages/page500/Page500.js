import React from 'react'
import {
  CButton,
  CCol,
  CContainer,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilMagnifyingGlass } from '@coreui/icons'
import { useNavigate } from 'react-router-dom'
const Page500 = () => {
  const navigate = useNavigate();
  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
       <CCol md={6}>
  <div className="text-center">
    <div className="mb-4">
      <i className="bi bi-envelope-exclamation text-danger" style={{fontSize: '5rem'}}></i>
    </div>
    
    <h1 className="text-danger mb-3">Unauthorized Attempt (401)</h1>
    
    <div className="alert alert-warning text-start">
      <h5 className="alert-heading "><i className="bi bi-info-circle me-2"></i>How to Register</h5>
      <p>This system requires a valid invitation to create an agent account.</p>
      <hr/>
      <div className="mb-2">
        <strong>If you received an invitation:</strong>
        <ul className="mb-0">
          <li>Use the link from your invitation email</li>
          <li>Do not type the URL directly</li>
        </ul>
      </div>
      <div>
        <strong>If you haven't received an invitation:</strong>
        <ul className="mb-0">
          <li>Contact your administrator</li>
          <li>Submit an access request form</li>
        </ul>
      </div>
    </div>
    
    <div className="mt-4">
      <CButton color="primary" onClick={() => navigate('/login')} className="me-2">
        <i className="bi bi-person-plus me-2"></i>Request Access
      </CButton>
      <CButton color="secondary" onClick={() => navigate('/login')}>
        <i className="bi bi-box-arrow-in-right me-2"></i>Go to Login
      </CButton>
    </div>
    
    <p className="text-muted small mt-4">
      <i className="bi bi-shield-check me-1"></i>
      This security measure ensures only authorized agents can join the platform.
    </p>
  </div>
</CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Page500
