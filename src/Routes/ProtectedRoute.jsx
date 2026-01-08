// src/components/ProtectedPolicyRoute.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  CContainer,
  CSpinner,
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CBadge,
  CProgress,
  CRow,
  CCol
} from '@coreui/react';
import {
  FaExclamationTriangle,
  FaCreditCard,
  FaLock,
  FaChartBar,
  FaShieldAlt,
  FaInfoCircle,
  FaEye
} from 'react-icons/fa';

const ProtectedPolicyRoute = ({ children }) => {
  const [status, setStatus] = useState({
    loading: true,
    canViewPolicies: false,
    canAddNewPolicies: false,  // ✅ Renamed to avoid conflict
    data: null,
    error: null
  });

  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  useEffect(() => {
  
    checkPolicyAccess();
  }, []);

  const checkPolicyAccess = async () => {
    try {
      const token = localStorage.getItem('token');
      
      
      if (!token) {
      
        navigate('/login');
        return;
      }

    
      const response = await axios.get(
        `${API_URL}/policy/policy-limit-status`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

    

      if (response.data.success) {
        // ✅ Allow viewing if user has plan, active subscription, and can add policies
        const canViewPolicies = 
          response.data.hasPlan &&
          response.data.hasActiveSubscription &&
          response.data.canAddPolicies;
        
        // ✅ Can add only if unlimited or has remaining capacity
        const canAddNewPolicies = canViewPolicies && 
          (response.data.isUnlimited || response.data.canAddMore);
        
      
        setStatus({
          loading: false,
          canViewPolicies: canViewPolicies,
          canAddNewPolicies: canAddNewPolicies,
          data: response.data
        });
      } else {
      
        setStatus({
          loading: false,
          canViewPolicies: false,
          canAddNewPolicies: false,
          error: response.data.message || 'Access denied'
        });
      }
    } catch (error) {
      console.error('🛡️ ProtectedPolicyRoute - Error:', error);
      console.error('🛡️ ProtectedPolicyRoute - Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      if (error.response?.status === 401) {
     
        localStorage.removeItem('token');
        navigate('/login');
        return;
      }
      
      setStatus({
        loading: false,
        canViewPolicies: false,
        canAddNewPolicies: false,
        error: error.response?.data?.message || 'Failed to verify subscription status'
      });
    }
  };

  if (status.loading) {
   
    return (
      <CContainer className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center">
          <CSpinner color="primary" size="lg" />
          <p className="mt-3">Checking your subscription status...</p>
        </div>
      </CContainer>
    );
  }


  // If user can VIEW policies, render children
  if (status.canViewPolicies) {
   
    // Pass canAddNewPolicies to children
    return React.cloneElement(children, {
      canAddNewPolicy: status.canAddNewPolicies,
      limitStatus: status.data
    });
  }



  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get status badge color
  const getStatusColor = (statusText) => {
    switch (statusText) {
      case 'active': return 'success';
      case 'trialing': return 'info';
      case 'past_due': return 'warning';
      case 'canceled': return 'danger';
      case 'expired': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <CContainer className="py-5">
      <div className="row justify-content-center">
        <div className="col-md-10 col-lg-8">
         
          {/* Current Plan Info Card */}
          {status.data?.hasPlan && (
            <CCard className="mb-4 border-primary shadow-sm">
              <CCardHeader className="bg-primary text-white d-flex align-items-center">
                <FaShieldAlt className="me-2" />
                <strong>Current Plan: {status.data?.planName}</strong>
                <CBadge color={getStatusColor(status.data?.subscriptionDetails?.status)} className="ms-2">
                  {status.data?.subscriptionDetails?.status || 'Unknown'}
                </CBadge>
              </CCardHeader>
              <CCardBody>
                <CRow className="mb-3">
                  <CCol md={6}>
                    <small className="text-muted">Subscription Status</small>
                    <div className="mt-1">
                      <CBadge color={getStatusColor(status.data?.subscriptionDetails?.status)} className="p-2">
                        {status.data?.subscriptionDetails?.status || 'Unknown'}
                      </CBadge>
                      {status.data?.hasActiveSubscription && (
                        <small className="text-success ms-2">
                          <FaEye className="me-1" />
                          Active
                        </small>
                      )}
                    </div>
                  </CCol>
                  <CCol md={6}>
                    <small className="text-muted">Valid Until</small>
                    <div className="fw-bold mt-1">
                      {formatDate(status.data?.subscriptionDetails?.endDate)}
                    </div>
                  </CCol>
                </CRow>
                
                {status.data?.canAddPolicies && (
                  <div className="mb-3">
                    <small className="text-muted d-block mb-2">
                      Policy Usage
                      {status.data?.isUnlimited && (
                        <CBadge color="success" className="ms-2">Unlimited</CBadge>
                      )}
                    </small>
                    {!status.data?.isUnlimited ? (
                      <>
                        <div className="d-flex justify-content-between mb-1">
                          <span>
                            {status.data?.currentPolicyCount} / {status.data?.policyLimit} policies
                          </span>
                          <span className="fw-bold">
                            {status.data?.remainingPolicyCount} remaining
                          </span>
                        </div>
                        <CProgress 
                          value={(status.data?.currentPolicyCount / status.data?.policyLimit) * 100}
                          color={
                            (status.data?.currentPolicyCount / status.data?.policyLimit) >= 1 ? 'danger' :
                            (status.data?.currentPolicyCount / status.data?.policyLimit) >= 0.9 ? 'danger' :
                            (status.data?.currentPolicyCount / status.data?.policyLimit) >= 0.75 ? 'warning' : 'success'
                          }
                          className="mb-2"
                          style={{ height: '10px' }}
                        />
                        {status.data?.currentPolicyCount >= status.data?.policyLimit && (
                          <div className="alert alert-danger py-2 mt-2">
                            <FaExclamationTriangle className="me-2" />
                            <strong>Limit reached!</strong> You cannot add more policies.
                          </div>
                        )}
                      </>
                    ) : (
                      <CBadge color="success" className="p-2">
                        <FaChartBar className="me-2" />
                        Unlimited policies available
                      </CBadge>
                    )}
                  </div>
                )}
              </CCardBody>
            </CCard>
          )}

          {/* Access Denied Message */}
          <CCard className="border-0 shadow-lg">
            <CCardBody className="text-center py-5 px-4">
              {!status.data?.hasPlan ? (
                <>
                  <div className="mb-4">
                    <div className="bg-warning text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                      <FaExclamationTriangle size={36} />
                    </div>
                  </div>
                  <h4 className="mb-3 fw-bold">No Subscription Plan Found</h4>
                  <p className="text-muted mb-4">
                    You need to subscribe to a plan to access the Policies section.
                    Choose from our available plans to start adding policies.
                  </p>
                  <div className="d-flex flex-column flex-md-row gap-3 justify-content-center">
                    <CButton 
                      color="primary" 
                      href="/plans"
                      className="px-4 py-2"
                    >
                      <FaCreditCard className="me-2" />
                      View Available Plans
                    </CButton>
                    <CButton 
                      color="secondary" 
                      href="/dashboard"
                      variant="outline"
                      className="px-4 py-2"
                    >
                      Go to Dashboard
                    </CButton>
                  </div>
                </>
              ) : !status.data?.hasActiveSubscription ? (
                <>
                  <div className="mb-4">
                    <div className="bg-danger text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                      <FaLock size={36} />
                    </div>
                  </div>
                  <h4 className="mb-3 fw-bold">Subscription Not Active</h4>
                  <p className="text-muted mb-4">
                    Your subscription is currently <strong className="text-danger">{status.data?.subscriptionDetails?.status}</strong>.
                    {status.data?.subscriptionDetails?.status === 'expired' && ' It has expired.'}
                    Please renew or activate your subscription to access policies.
                  </p>
                  <div className="d-flex flex-column flex-md-row gap-3 justify-content-center">
                    <CButton 
                      color="primary" 
                      href="/plans"
                      className="px-4 py-2"
                    >
                      Manage Subscription
                    </CButton>
                    <CButton 
                      color="secondary" 
                      href="/dashboard"
                      variant="outline"
                      className="px-4 py-2"
                    >
                      Go to Dashboard
                    </CButton>
                  </div>
                </>
              ) : !status.data?.canAddPolicies ? (
                <>
                  <div className="mb-4">
                    <div className="bg-info text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                      <FaExclamationTriangle size={36} />
                    </div>
                  </div>
                  <h4 className="mb-3 fw-bold">Plan Upgrade Required</h4>
                  <p className="text-muted mb-4">
                    Your current plan <strong>{status.data?.planName}</strong> doesn't include 
                    policy creation feature. Please upgrade to a plan that includes this feature.
                  </p>
                  <div className="d-flex flex-column flex-md-row gap-3 justify-content-center">
                    <CButton 
                      color="success" 
                      href="/plans"
                      className="px-4 py-2"
                    >
                      Upgrade Your Plan
                    </CButton>
                    <CButton 
                      color="secondary" 
                      href="/dashboard"
                      variant="outline"
                      className="px-4 py-2"
                    >
                      Go to Dashboard
                    </CButton>
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-4">
                    <div className="bg-secondary text-white rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                      <FaLock size={36} />
                    </div>
                  </div>
                  <h4 className="mb-3 fw-bold">Access Denied</h4>
                  <p className="text-muted mb-4">
                    {status.error || 'You do not have permission to access this section.'}
                    <br />
                    <small className="text-muted">
                      Debug Info: 
                      hasPlan: {status.data?.hasPlan ? 'true' : 'false'}, 
                      hasActiveSubscription: {status.data?.hasActiveSubscription ? 'true' : 'false'},
                      canAddPolicies: {status.data?.canAddPolicies ? 'true' : 'false'},
                      canAddMore: {status.data?.canAddMore ? 'true' : 'false'},
                      isUnlimited: {status.data?.isUnlimited ? 'true' : 'false'}
                    </small>
                  </p>
                  <CButton 
                    color="primary" 
                    href="/dashboard"
                    className="px-4 py-2"
                  >
                    Go to Dashboard
                  </CButton>
                </>
              )}
            </CCardBody>
          </CCard>
        </div>
      </div>
    </CContainer>
  );
};

export default ProtectedPolicyRoute;