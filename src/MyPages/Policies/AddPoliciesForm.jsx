// src/MyPages/Policies/AddPoliciesForm.jsx
import React, { useEffect, useState } from 'react'
import {
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CButton,
  CToaster,
  CToast,
  CToastBody,
  CToastHeader,
  CFormFeedback,
  CAlert,
  CProgress,
  CBadge
} from '@coreui/react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { FaSpinner, FaSave, FaEdit, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL

const AddPoliciesForm = ({
  existingPolicy = null,
  isEditMode = false,
  setVisible,
  fetchPolicies,
  triggerRefresh,
  limitStatus: propLimitStatus
}) => {
  const [formData, setFormData] = useState({
    policyName: '',
    policyPlan: '',
    effectiveDate: '',
    renewalDate: '',
    policyNumber: '',
    premiumAmount: '',
    carrierId: '',
  })

  const [validated, setValidated] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [carriers, setCarriers] = useState([])
  const [limitStatus, setLimitStatus] = useState(propLimitStatus)
  const [checkingLimit, setCheckingLimit] = useState(false)
  const navigate = useNavigate()

  // Load existing policy in edit mode
  useEffect(() => {
    if (existingPolicy) {
      setFormData({
        policyName: existingPolicy.policyName || '',
        policyNumber: existingPolicy.policyNumber || '',
        policyPlan: existingPolicy.policyPlan || '',
        effectiveDate: existingPolicy.effectiveDate
          ? existingPolicy.effectiveDate.split('T')[0]
          : '',
        renewalDate: existingPolicy.renewalDate ? existingPolicy.renewalDate.split('T')[0] : '',
        carrierId: existingPolicy.carrierId?._id || '',
        premiumAmount: existingPolicy.premiumAmount || ''
      })
    }
  }, [existingPolicy])

  // Check policy limit for new policies
  useEffect(() => {
    if (!isEditMode && !propLimitStatus) {
      checkPolicyLimit()
    } else if (propLimitStatus) {
      setLimitStatus(propLimitStatus)
    }
  }, [isEditMode, propLimitStatus])

  const checkPolicyLimit = async () => {
    try {
      setCheckingLimit(true)
      const token = localStorage.getItem('token')
      const response = await axios.get(
        `${API_URL}/policy/policy-limit-status`,
        { headers: { Authorization: `Bearer ${token}`} }
      )
      
      if (response.data.success) {
        setLimitStatus(response.data)
      }
    } catch (error) {
      console.error('Failed to check policy limit:', error)
    } finally {
      setCheckingLimit(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const showToast = (title, message) => {
    setToast(
      <CToast animation={false} autohide={false} visible={true}>
        <CToastHeader closeButton>
          <svg
            className="rounded me-2"
            width="20"
            height="20"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="xMidYMid slice"
            focusable="false"
            role="img"
          >
            <rect width="100%" height="100%" fill="#007aff"></rect>
          </svg>
          <div className="fw-bold me-auto">{title}</div>
        </CToastHeader>
        <CToastBody>{message}</CToastBody>
      </CToast>,
    )
  }

  const fetchCarriers = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/carrier/carrier-policy`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setCarriers(res.data.carriers)
    } catch (err) {
      console.error('Error fetching carriers:', err)
    }
  }

  useEffect(() => {
    fetchCarriers()
  }, [])

  // Render limit warning for new policies
  const renderLimitWarning = () => {
    if (isEditMode || checkingLimit) return null
    
    if (!limitStatus?.hasPlan) {
      return (
        <CAlert color="warning" className="mb-3">
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="me-3 flex-shrink-0" />
            <div>
              <strong>No subscription plan found.</strong> You need to subscribe to add policies.
              <CButton 
                color="primary" 
                size="sm" 
                href="/plans" 
                className="ms-3"
              >
                View Plans
              </CButton>
            </div>
          </div>
        </CAlert>
      )
    }

    if (!limitStatus?.canAddPolicies) {
      return (
        <CAlert color="danger" className="mb-3">
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="me-3 flex-shrink-0" />
            <div>
              <strong>Feature not available.</strong> Your current plan doesn't include policy creation.
              <CButton 
                color="primary" 
                size="sm" 
                href="/plans" 
                className="ms-3"
              >
                Upgrade Plan
              </CButton>
            </div>
          </div>
        </CAlert>
      )
    }

    if (!limitStatus?.canAddMore) {
      return (
        <CAlert color="danger" className="mb-3">
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="me-3 flex-shrink-0" />
            <div>
              <strong>Limit reached!</strong> You've used all {limitStatus.policyLimit} policies in your plan.
              <CButton 
                color="primary" 
                size="sm" 
                href="/plans" 
                className="ms-3"
              >
                Upgrade Plan
              </CButton>
            </div>  
          </div>
        </CAlert>
      )
    }

    if (limitStatus?.isUnlimited) {
      return (
        <CAlert color="success" className="mb-3">
          <div className="d-flex align-items-center">
            <FaCheckCircle className="me-3 flex-shrink-0" />
            <div>
              <strong>Unlimited policies available.</strong> You can add as many policies as you need.
            </div>
          </div>
        </CAlert>
      )
    }

    const percentage = (limitStatus.currentPolicyCount / limitStatus.policyLimit) * 100
    const getColor = () => {
      if (percentage >= 90) return 'danger'
      if (percentage >= 75) return 'warning'
      return 'success'
    }

    return (
      <CAlert color="info" className="mb-3">
        <div className="d-flex flex-column">
          <div className="d-flex align-items-center mb-2">
            <FaCheckCircle className="me-3 flex-shrink-0" />
            <div className="flex-grow-1">
              <strong>Policy limit:</strong> {limitStatus.currentPolicyCount} of {limitStatus.policyLimit} used
              <CBadge color="primary" className="ms-2">
                {limitStatus.remainingPolicyCount} remaining
              </CBadge>
            </div>
          </div>
          {/* <CProgress 
            value={percentage} 
            color={getColor()}
            className="mt-2"
            style={{ height: '6px' }}
          />
          {percentage >= 90 && (
            <small className="mt-2 d-block text-danger">
              <FaExclamationTriangle className="me-1" />
              Near limit! Consider upgrading your plan.
            </small>
          )} */}
        </div>
      </CAlert>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget

    if (form.checkValidity() === false) {
      e.stopPropagation()
      setValidated(true)
      return
    }

    // Check limit before submitting (for non-edit mode)
    if (!isEditMode && limitStatus && !limitStatus.canAddMore) {
      Swal.fire({
        icon: 'error',
        title: 'Limit Reached',
        html: `
          <div class="text-start">
            <p>Cannot add policy because:</p>
            <ul>
              <li>You have reached your policy limit of <strong>${limitStatus.policyLimit}</strong></li>
              <li>Current usage: <strong>${limitStatus.currentPolicyCount} policies</strong></li>
            </ul>
            <p class="mt-3">Please upgrade your plan to add more policies.</p>
          </div>
        `,
        showConfirmButton: true,
        confirmButtonText: 'Upgrade Plan',
        showCancelButton: true,
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = '/plans'
        }
      })
      return
    }

    setValidated(true)
    setLoading(true)

    const token = localStorage.getItem('token')

    try {
      if (isEditMode && existingPolicy?._id) {
        await axios.put(`${API_URL}/policy/update-policy/${existingPolicy._id}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Policy updated successfully!',
          showConfirmButton: false,
          timer: 3000,
        })

        if (fetchPolicies) fetchPolicies()
        if (triggerRefresh) triggerRefresh()
        setVisible(false)
      } else {
        const response = await axios.post(`${API_URL}/policy/add-policy`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Policy added successfully!',
          html: response.data.limitInfo ? `
            <div class="text-start">
              <p>Policy added successfully!</p>
              <small class="text-muted">
                ${response.data.limitInfo.isUnlimited ? 'Unlimited' : `${response.data.remainingPolicyCount} policies remaining`}
              </small>
            </div>
          ` : 'Policy added successfully!',
          showConfirmButton: false,
          timer: 3000,
        })

        setValidated(false)
        setFormData({
          policyName: '',
          policyPlan: '',
          effectiveDate: '',
          renewalDate: '',
          policyNumber: '',
          carrierId: '',
          premiumAmount: ''
        })

        if (triggerRefresh) triggerRefresh()
        setVisible(false)
      }
    } catch (err) {
      console.error(err)
      
      if (err.response?.data?.code === 'POLICY_LIMIT_REACHED') {
        Swal.fire({
          icon: 'error',
          title: 'Limit Reached',
          html: `
            <div class="text-start">
              <p>${err.response.data.message}</p>
              <ul>
                <li>Limit: ${err.response.data.limit} policies</li>
                <li>Current: ${err.response.data.current} policies</li>
              </ul>
              <p class="mt-3">Please upgrade your plan to add more policies.</p>
            </div>
          `,
          showConfirmButton: true,
          confirmButtonText: 'Upgrade Plan',
          showCancelButton: true,
          cancelButtonText: 'Cancel'
        }).then((result) => {
          if (result.isConfirmed) {
            window.location.href = '/plans'
          }
        })
      } else {
        showToast('Error', err.response?.data?.message || 'Something went wrong. Try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CCard className="shadow-sm border-0">
        <h4 className="fw-bold text-center text-primary p-4 mb-0">
          {isEditMode ? 'Update Policy' : 'Add Policy'}
        </h4>

        <CCardBody style={{ minHeight: '360px' }}>
          {/* Limit Warning */}
          {renderLimitWarning()}

          <CForm
            noValidate
            validated={validated}
            onSubmit={handleSubmit}
            className="needs-validation"
          >
            {/* Policy Details */}
            <fieldset className="border p-3 mb-4 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold">
                Policy Details
              </legend>

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel>
                    Policy Name<span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="text"
                    name="policyName"
                    value={formData.policyName}
                    onChange={handleChange}
                    placeholder="Enter policy name"
                    required
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                    feedbackInvalid="Please enter policy name."
                  />
                </CCol>

                <CCol md={6}>
                  <CFormLabel>
                    Policy Number <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="number"
                    name="policyNumber"
                    value={formData.policyNumber}
                    onChange={handleChange}
                    placeholder="Enter policy number"
                    required
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                    feedbackInvalid="Please enter policy number."
                  />
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel>
                    Plan Type <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    name="policyPlan"
                    value={formData.policyPlan}
                    onChange={handleChange}
                    required
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                    feedbackInvalid="Please enter policy plan."
                    size="md"
                  >
                    <option value="">--Select Plan Type--</option>
                    <option>Individual Health</option>
                    <option>Family Health</option>
                    <option>Medicare</option>
                    <option>Dental</option>
                    <option>Vision</option>
                  </CFormSelect>
                </CCol>

                <CCol md={6}>
                  <CFormLabel>
                    Premium Amount (Optional)
                  </CFormLabel>
                  <CFormInput
                    type="number"
                    name="premiumAmount"
                    value={formData.premiumAmount}
                    onChange={handleChange}
                    placeholder="Enter premium Amount"
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                  />
                </CCol>
              </CRow>

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel>
                    Effective Date<span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="date"
                    name="effectiveDate"
                    value={formData.effectiveDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={handleChange}
                    required
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                    feedbackInvalid="Please select an Effective date that is today or later."
                  />
                </CCol>

                <CCol md={6}>
                  <CFormLabel>
                    Renewal Date<span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="date"
                    name="renewalDate"
                    value={formData.renewalDate}
                    min={formData.effectiveDate || new Date().toISOString().split('T')[0]}
                    onChange={handleChange}
                    required
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                    feedbackInvalid="Please select a renewal date that is today or later."
                  />
                </CCol>
              </CRow>
            </fieldset>
            
            <fieldset className="border p-3 mb-4 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold">
                Assign Carrier
              </legend>

              <CRow>
                <CCol md={12}>
                  <CFormLabel className="mt-2">
                    Carrier Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormSelect
                    name="carrierId"
                    value={formData.carrierId}
                    onChange={handleChange}
                    required
                    disabled={!isEditMode && limitStatus && !limitStatus.canAddMore}
                    feedbackInvalid="Please select a carrier."
                    size="sm"
                  >
                    <option value="">--Select Carrier--</option>
                    {carriers.map((carrier) => (
                      <option key={carrier._id} value={carrier._id}>
                        {carrier.carrierName}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
              </CRow>
            </fieldset>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <CButton
                type="button"
                color="secondary"
                onClick={() => {
                  if (setVisible) setVisible(false)
                  else navigate('/policies')
                }}
              >
                Cancel
              </CButton>

              <CButton 
                color="primary" 
                type="submit" 
                disabled={loading || (!isEditMode && limitStatus && !limitStatus.canAddMore)}
              >
                {loading ? (
                  <>
                    <FaSpinner className="me-2 fa-spin" />
                    {isEditMode ? 'Updating...' : 'Adding...'}
                  </>
                ) : isEditMode ? (
                  <>
                    <FaEdit className="me-2" /> Update Policy
                  </>
                ) : (
                  <>
                    <FaSave className="me-2" /> Save Policy
                  </>
                )}
              </CButton>
            </div>
          </CForm>
        </CCardBody>
      </CCard>

      <CToaster placement="top-end">{toast}</CToaster>
    </>
  )
}

export default AddPoliciesForm