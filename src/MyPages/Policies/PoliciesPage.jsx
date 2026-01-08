// src/MyPages/Policies/PoliciesPage.jsx
import React, { useState, useEffect } from 'react'
import PoliciesTable from './PoliciesTable'
import {
  CButton,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalBody,
  CContainer,
  CRow,
  CCol,
  CAlert,
  CBadge,
  CProgress,
  CSpinner
} from '@coreui/react'
import { useLocation } from 'react-router-dom'
import { FaPlusCircle, FaExclamationTriangle, FaCheckCircle, FaInfoCircle } from 'react-icons/fa'
import { cilSearch } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import AddPoliciesForm from './AddPoliciesForm'
import axios from 'axios'
import Swal from 'sweetalert2'

function PoliciesPage({ canAddNewPolicy = true, limitStatus: propLimitStatus }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [addVisible, setAddVisible] = useState(false)
  const [refresh, setRefresh] = useState(false)
  const [limitStatus, setLimitStatus] = useState(propLimitStatus)
  const [loadingLimit, setLoadingLimit] = useState(!propLimitStatus) // Only load if no prop
  const [policies, setPolicies] = useState([])
  const [loadingPolicies, setLoadingPolicies] = useState(true)

  const API_URL = import.meta.env.VITE_API_URL

  const location = useLocation()
  useEffect(() => {
    console.log("PoliciesPage - Location state:", location.state);
    if (location.state?.openAddModal) {
      setAddVisible(true)
      window.history.replaceState({}, document.title)
    }
  }, [location])

  // Fetch policy limit status only if not provided as prop
  useEffect(() => {
    console.log("PoliciesPage - useEffect triggered, propLimitStatus:", !!propLimitStatus);
    if (!propLimitStatus) {
      fetchPolicyLimit();
    }
    fetchPolicies();
  }, [])

  const fetchPolicyLimit = async () => {
    try {
      console.log("PoliciesPage - fetchPolicyLimit called");
      setLoadingLimit(true)
      const token = localStorage.getItem('token')
      console.log("PoliciesPage - Token exists:", !!token);
      
      const response = await axios.get(
        `${API_URL}/policy/policy-limit-status`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      console.log("PoliciesPage - Limit status response:", response.data);
      
      if (response.data.success) {
        setLimitStatus(response.data)
      }
    } catch (error) {
      console.error('PoliciesPage - Failed to fetch policy limit:', error)
    } finally {
      console.log("PoliciesPage - setLoadingLimit false");
      setLoadingLimit(false)
    }
  }

  const fetchPolicies = async () => {
    try {
      console.log("PoliciesPage - fetchPolicies called");
      setLoadingPolicies(true)
      const token = localStorage.getItem('token')
      
      const response = await axios.get(
        `${API_URL}/policy/policy-table`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      
      console.log("PoliciesPage - Policies response:", response.data);
      
      if (response.data.success) {
        setPolicies(response.data.policies || [])
      }
    } catch (error) {
      console.error('PoliciesPage - Failed to fetch policies:', error)
    } finally {
      console.log("PoliciesPage - setLoadingPolicies false");
      setLoadingPolicies(false)
    }
  }

  const handleRefresh = () => {
    console.log("PoliciesPage - handleRefresh called");
    setRefresh(prev => !prev)
    if (!propLimitStatus) {
      fetchPolicyLimit()
    }
    fetchPolicies()
  }

  // Check if user can add policies
  const canAddPolicy = () => {
    if (propLimitStatus) {
      // Use prop from ProtectedRoute
      console.log("PoliciesPage - Using prop canAddNewPolicy:", canAddNewPolicy);
      return canAddNewPolicy;
    }
    // Fallback to local state logic
    const can = limitStatus?.canAddPolicies && limitStatus?.canAddMore;
    console.log("PoliciesPage - Using local state canAddPolicy:", {
      canAddPolicies: limitStatus?.canAddPolicies,
      canAddMore: limitStatus?.canAddMore,
      result: can
    });
    return can;
  }

  // Render limit alert
  const renderLimitAlert = () => {
    console.log("PoliciesPage - renderLimitAlert called", {
      loadingLimit,
      limitStatus,
      propLimitStatus: !!propLimitStatus
    });
    
    if (loadingLimit && !propLimitStatus) {
      console.log("PoliciesPage - Still loading limit");
      return (
        <CAlert color="info" className="mb-4">
          <div className="d-flex align-items-center">
            <CSpinner size="sm" className="me-3" />
            <div>Checking subscription status...</div>
          </div>
        </CAlert>
      )
    }

    const currentLimitStatus = propLimitStatus || limitStatus;
    
    if (!currentLimitStatus?.hasPlan) {
      return (
        <CAlert color="warning" className="mb-4">
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="me-3 flex-shrink-0" />
            <div>
              <strong>No active plan.</strong> Subscribe to a plan to add policies.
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

    if (!currentLimitStatus?.canAddPolicies) {
      return (
        <CAlert color="danger" className="mb-4">
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="me-3 flex-shrink-0" />
            <div>
              <strong>Feature not included.</strong> Your plan <strong>{currentLimitStatus.planName}</strong> doesn't include policy creation.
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

    if (!canAddPolicy()) {
      return (
        <CAlert color="danger" className="mb-4">
          <div className="d-flex align-items-center">
            <FaExclamationTriangle className="me-3 flex-shrink-0" />
            <div>
              <strong>Limit reached!</strong> You've used all {currentLimitStatus.policyLimit} policies.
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

    if (currentLimitStatus?.isUnlimited) {
      return (
        <CAlert color="success" className="mb-4">
          <div className="d-flex align-items-center">
            <FaCheckCircle className="me-3 flex-shrink-0" />
            <div>
              <strong>Unlimited policies available.</strong> You can add as many policies as you need.
            </div>
          </div>
        </CAlert>
      )
    }

    const percentage = (currentLimitStatus.currentPolicyCount / currentLimitStatus.policyLimit) * 100
    const getColor = () => {
      if (percentage >= 90) return 'danger'
      if (percentage >= 75) return 'warning'
      return 'success'
    }

    return (
      <CAlert color={getColor()} className="mb-4">
        <div className="d-flex flex-column">
          <div className="d-flex align-items-center mb-2">
            <FaInfoCircle className="me-3 flex-shrink-0" />
            <div className="flex-grow-1">
              <strong>Policy usage:</strong> {currentLimitStatus.currentPolicyCount} of {currentLimitStatus.policyLimit}
              <CBadge color="primary" className="ms-2">
                {currentLimitStatus.remainingPolicyCount} remaining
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
            <small className="mt-2 d-block">
              <FaExclamationTriangle className="me-1" />
              Near limit! Consider upgrading your plan.
            </small>
          )} */}
        </div>
      </CAlert>
    )
  }

  // Handle add policy click
  const handleAddPolicyClick = () => {
    console.log("PoliciesPage - handleAddPolicyClick called, canAddPolicy:", canAddPolicy());
    if (!canAddPolicy()) {
      const currentLimitStatus = propLimitStatus || limitStatus;
      Swal.fire({
        icon: 'error',
        title: 'Cannot Add Policy',
        html: `
          <div class="text-start">
            <p>You cannot add a new policy because:</p>
            <ul>
              ${!currentLimitStatus?.hasPlan ? '<li>No subscription plan found</li>' : ''}
              ${!currentLimitStatus?.canAddPolicies ? `<li>Your plan <strong>${currentLimitStatus?.planName}</strong> doesn't include policy creation</li>` : ''}
              ${!canAddPolicy() ? `<li>You've reached your limit of ${currentLimitStatus?.policyLimit} policies</li>` : ''}
            </ul>
            <p class="mt-3">Please upgrade your plan to add more policies.</p>
          </div>
        `,
        showConfirmButton: true,
        confirmButtonText: 'View Plans',
        showCancelButton: true,
        cancelButtonText: 'Cancel'
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = '/plans'
        }
      })
      return
    }
    console.log("PoliciesPage - Opening add policy modal");
    setAddVisible(true)
  }

  console.log("PoliciesPage - Render called", {
    loadingLimit,
    limitStatus: propLimitStatus ? 'from prop' : 'from state',
    loadingPolicies,
    policiesCount: policies.length,
    canAddPolicy: canAddPolicy()
  });

  return (
    <CContainer fluid className="px-3 px-md-4 py-3">
      {/* Limit Status Alert */}
      {renderLimitAlert()}

      {/* Header Section - Responsive */}
      <CRow className="mb-3 mb-md-4 align-items-center">
        <CCol xs={12} md={6} className="mb-3 mb-md-0">
          <h2 className="mb-0 ms-3 fs-3 fs-md-2 fw-bold">Policies</h2>
          {(propLimitStatus || limitStatus)?.hasPlan && (
            <small className="text-muted ms-3">
              Plan: <strong>{(propLimitStatus || limitStatus)?.planName}</strong>
              {(propLimitStatus || limitStatus)?.subscriptionStatus && (
                <>
                  <CBadge 
                    color={(propLimitStatus || limitStatus)?.subscriptionStatus === 'active' ? 'success' : 'warning'} 
                    className="ms-2"
                  >
                    {(propLimitStatus || limitStatus)?.subscriptionStatus}
                  </CBadge>
                </>
              )}
            </small>
          )}
        </CCol>
        
        <CCol xs={12} md={6}>
          <CRow className="g-2 align-items-center justify-content-end">
            <CCol xs={8} sm={7} md={8} lg={6}>
              <CInputGroup className="w-100">
                <CInputGroupText className="bg-primary text-white">
                  <CIcon icon={cilSearch} />
                </CInputGroupText>
                <CFormInput
                  type="text"
                  placeholder="Search Policies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-start-0"
                />
              </CInputGroup>
            </CCol>
            
            <CCol xs={4} sm={5} md={4} lg={3}>
              <CButton
                color="primary"
                className="d-flex align-items-center justify-content-center gap-1 gap-md-2 w-75"
                onClick={handleAddPolicyClick}
                disabled={!canAddPolicy()}
              >
                <FaPlusCircle size={14} />
                <span className="d-none d-sm-inline">Policy</span>
                <span className="d-sm-none">Add</span>
              </CButton>
            </CCol>
          </CRow>
        </CCol>
      </CRow>

      {/* Policy Usage Stats */}
      {(propLimitStatus || limitStatus)?.canAddPolicies && !(propLimitStatus || limitStatus)?.isUnlimited && (
        <CRow className="mb-4">
          <CCol>
            <div className="bg-light p-3 rounded">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="text-muted">Policy Usage</small>
                  <div className="d-flex align-items-center">
                    <h5 className="mb-0 me-3">
                      {(propLimitStatus || limitStatus)?.currentPolicyCount} / {(propLimitStatus || limitStatus)?.policyLimit}
                    </h5>
                    <CBadge color="primary">
                      {(propLimitStatus || limitStatus)?.remainingPolicyCount} remaining
                    </CBadge>
                  </div>
                </div>
                <div>
                  <CButton 
                    color="primary" 
                    size="sm" 
                    href="/plans" 
                    variant="outline"
                  >
                    Upgrade Plan
                  </CButton>
                </div>
              </div>
            </div>
          </CCol>
        </CRow>
      )}

      {/* Table Section - Show loading or table */}
      <div className="mt-3 mt-md-4">
        {loadingPolicies ? (
          <div className="text-center py-5">
            <CSpinner color="primary" />
            <p className="mt-3">Loading policies...</p>
          </div>
        ) : (
          <PoliciesTable 
            searchTerm={searchTerm} 
            refresh={refresh}
            limitStatus={propLimitStatus || limitStatus}
            canAddNewPolicy={canAddPolicy()}
          />
        )}
      </div>

      {/* Add Policy Modal - Responsive */}
      <CModal 
        visible={addVisible} 
        onClose={() => setAddVisible(false)} 
        size="lg"
        fullscreen="md"
      >
        <CModalBody className="p-3 p-md-4">
          <AddPoliciesForm 
            isEditMode={false} 
            setVisible={setAddVisible} 
            triggerRefresh={handleRefresh}
            limitStatus={propLimitStatus || limitStatus}
            canAddNewPolicy={canAddPolicy()}
          />
        </CModalBody>
      </CModal>
    </CContainer>
  )
}

export default PoliciesPage