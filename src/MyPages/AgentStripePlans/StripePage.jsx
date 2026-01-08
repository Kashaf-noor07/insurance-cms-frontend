// AgentSubscription.jsx
import React, { useEffect, useState } from 'react'
import {
  CButton,
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardTitle,
  CCardText,
  CSpinner,
  CBadge,
  CListGroup,
  CListGroupItem,
  CAlert,
} from '@coreui/react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { FaCheck, FaShieldAlt, FaCreditCard, FaHistory, FaExclamationTriangle } from 'react-icons/fa'

const AgentSubscription = () => {
  const [plans, setPlans] = useState([])
  const [currentSubscription, setCurrentSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processingPlanId, setProcessingPlanId] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL

  useEffect(() => {
    fetchPlans()
    fetchCurrentSubscription()
  }, [])

// AgentSubscription.jsx or StripePage.jsx
const fetchPlans = async () => {
  try {
    const token = localStorage.getItem('token');
    
   
  
   
    const response = await axios.get(`${API_URL}/stripe/plans`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      setPlans(response.data.plans || []);
    }
  } catch (error) {
    console.error('Fetch plans error:', error);
    
    // More detailed error logging
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      console.error('Response headers:', error.response.headers);
      
      // Handle specific error cases
      if (error.response.status === 401) {
        // Clear invalid token
        localStorage.removeItem('token');
        
        Swal.fire({
          icon: 'error',
          title: 'Session Expired',
          text: 'Your session has expired. Please login again.',
          confirmButtonText: 'Login',
          showCancelButton: false,
        }).then((result) => {
          if (result.isConfirmed) {
            window.location.href = '/login';
          }
        });
      }
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error setting up request:', error.message);
    }
  } finally {
    setLoading(false);
  }
};


  const fetchCurrentSubscription = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get(`${API_URL}/stripe/subscription`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.data.success) {
        setCurrentSubscription(response.data.subscription)
      }
    } catch (error) {
      console.error('Fetch subscription error:', error)
    }
  }

  const handleSubscribeOrChange = async (planId, actionType) => {
    let confirmResult;
    
    if (actionType === 'upgrade') {
      confirmResult = await Swal.fire({
        title: 'Upgrade Plan?',
        html: `
          <p>You will be charged the <strong>full amount</strong> of the new plan immediately.</p>
          <p>Your current plan will be <strong>canceled</strong> and replaced.</p>
          <p>You will get <strong>immediate access</strong> to upgraded features.</p>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, upgrade now',
        cancelButtonText: 'Cancel',
      })
    } else if (actionType === 'downgrade') {
      confirmResult = await Swal.fire({
        title: 'Downgrade Plan?',
        html: `
          <p>You will be charged the <strong>full amount</strong> of the new plan immediately.</p>
          <p>Your current plan will be <strong>canceled</strong> and replaced.</p>
          <p><strong class="text-danger">You will IMMEDIATELY lose access to features from your current plan.</strong></p>
          <p>Any remaining days on your current plan will be <strong>lost</strong>.</p>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ffc107',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, downgrade now',
        cancelButtonText: 'Cancel',
      })
    } else if (actionType === 'switch') {
      confirmResult = await Swal.fire({
        title: 'Switch Plan?',
        html: `
          <p>You will be charged the <strong>full amount</strong> immediately.</p>
          <p>Your current plan will be <strong>canceled</strong> and replaced.</p>
          <p>Features will update based on the new plan.</p>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonColor: '#0d6efd',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Yes, switch now',
        cancelButtonText: 'Cancel',
      })
    } else {
      confirmResult = { isConfirmed: true }
    }

    if (!confirmResult.isConfirmed) return

    try {
      setProcessingPlanId(planId)
      const token = localStorage.getItem('token')

      const response = await axios.post(
        `${API_URL}/stripe/create-checkout-session`,
        { planId },
        { headers: { Authorization: `Bearer ${token}` } },
      )

      if (response.data.success) {
        window.location.href = response.data.url
      }
    } catch (error) {
      console.error('Checkout error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.error || 'Failed to create checkout session',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      })
      setProcessingPlanId(null)
    }
  }

  const handleCancelSubscription = async () => {
    const result = await Swal.fire({
      title: 'Cancel Subscription?',
      html: `
        <p class="text-danger"><strong>Warning: This action is immediate!</strong></p>
        <p>Your subscription will be <strong>canceled immediately</strong>.</p>
        <p>All access to plan features will be <strong>revoked instantly</strong>.</p>
        <p>There will be <strong>no refund</strong> for the remaining period.</p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, cancel immediately',
      cancelButtonText: 'Keep subscription',
    })

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.post(
          `${API_URL}/stripe/cancel-subscription`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        )

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Subscription Canceled',
            text: response.data.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
          })
          fetchCurrentSubscription()
          fetchPlans()
        }
      } catch (error) {
        console.error('Cancel error:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.error || 'Failed to cancel subscription',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
        })
      }
    }
  }

  const handleManageBilling = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.post(
        `${API_URL}/stripe/create-portal-session`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      )

      if (response.data.success) {
        window.location.href = response.data.url
      }
    } catch (error) {
      console.error('Portal error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.error || 'Failed to open billing portal',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      })
    }
  }

  const formatPrice = (amountInCents, currency = 'usd') => {
    const amount = amountInCents / 100
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'active':
        return 'success'
      case 'trialing':
        return 'info'
      case 'past_due':
        return 'danger'
      case 'none':
      case 'canceled':
        return 'secondary'
      default:
        return 'secondary'
    }
  }

  if (loading) {
    return (
      <CContainer
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: '60vh' }}
      >
        <CSpinner color="primary" />
        <span className="ms-3">Loading subscription plans...</span>
      </CContainer>
    )
  }

  return (
    <CContainer className="py-4">
      {/* Current Subscription Section */}
      {currentSubscription?.hasActiveSubscription && (
        <CRow className="mb-4">
          <CCol>
            <CCard className="border-primary">
              <CCardBody>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h4 className="mb-2">
                      <FaShieldAlt className="me-2 text-primary" />
                      Current Subscription
                    </h4>
                   
                    <CBadge
                      color={getStatusBadgeColor(currentSubscription.status)}
                      className="me-2"
                    >
                      {currentSubscription.status}
                    </CBadge>
                  </div>
                  <div className="text-end">
                    <h3 className="text-primary mb-0">
                      {currentSubscription.planName || 'Active Plan'}
                    </h3>
                  </div>
                </div>

                <CRow className="mb-3">
                  <CCol md={4}>
                    <small className="text-muted">Start Date</small>
                    <div className="fw-bold">{formatDate(currentSubscription.startDate)}</div>
                  </CCol>
                  <CCol md={4}>
                    <small className="text-muted">Renewal Date</small>
                    <div className="fw-bold">{formatDate(currentSubscription.endDate)}</div>
                  </CCol>
                  <CCol md={4}>
                    <small className="text-muted">Status</small>
                    <div className="fw-bold text-capitalize">{currentSubscription.status}</div>
                  </CCol>
                </CRow>

                {currentSubscription.planDetails && (
                  <div className="mb-3">
                    <h6>Plan Features:</h6>
                    <CListGroup flush>
                      {currentSubscription.planDetails.feature?.map((feature, idx) => (
                        <CListGroupItem key={idx} className="border-0 px-0 py-1">
                          <FaCheck className="text-success me-2" size={14} />
                          <span>{feature.name}</span>
                          {feature.limit && (
                            <small className="text-muted ms-2">
                              ({feature.limit})
                            </small>
                          )}
                        </CListGroupItem>
                      ))}
                    </CListGroup>
                  </div>
                )}

                <div className="d-flex gap-2 flex-wrap">
                  <CButton color="primary" variant="outline" onClick={handleManageBilling}>
                    <FaCreditCard className="me-2" />
                    Manage Billing
                  </CButton>

                  <CButton color="danger" variant="outline" onClick={handleCancelSubscription}>
                    Cancel Subscription
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      )}

      {/* Available Plans Section */}
      <CRow className="mb-4">
        <CCol>
          <h2 className="mb-3">
            {currentSubscription?.hasActiveSubscription ? 'Change Your Plan' : 'Choose Your Plan'}
          </h2>
          <p className="text-muted">Select the plan that best fits your needs</p>
        </CCol>
      </CRow>

      {/* Important Notice for Plan Changes */}
      {currentSubscription?.hasActiveSubscription && (
        <CRow className="mb-4">
          <CCol>
            <CAlert color="warning" className="d-flex align-items-start">
              <FaExclamationTriangle className="me-3 mt-1" size={24} />
              <div>
                <strong>Important: Immediate Plan Changes</strong>
                <ul className="mb-0 mt-2 small">
                  <li>Changing plans will <strong>cancel your current subscription immediately</strong></li>
                  <li>You will be charged the <strong>full amount</strong> of the new plan right away</li>
                  <li>Any remaining days on your current plan will be <strong>lost</strong></li>
                  <li>Access changes take effect <strong>immediately</strong> after payment</li>
                </ul>
              </div>
            </CAlert>
          </CCol>
        </CRow>
      )}

      {plans.length === 0 ? (
        <CAlert color="info">
          <h5>No Plans Available</h5>
          <p className="mb-0">
            There are currently no subscription plans available. Please check back later.
          </p>
        </CAlert>
      ) : (
        <CRow className="g-4">
          {plans.map((plan) => {
            const isCurrentPlan = currentSubscription?.planDetails?._id === plan.id
            const hasSubscription = currentSubscription?.hasActiveSubscription

            const isUpgrade = hasSubscription && plan.price > currentSubscription?.planDetails?.amount
            const isDowngrade = hasSubscription && plan.price < currentSubscription?.planDetails?.amount
            const isSamePrice = hasSubscription && 
                               plan.price === currentSubscription?.planDetails?.amount &&
                               plan.id !== currentSubscription?.planDetails?._id

            let buttonColor = 'primary'
            let buttonText = 'Subscribe'
            let actionType = 'subscribe'

            if (isCurrentPlan) {
              buttonColor = 'secondary'
              buttonText = 'Current Plan'
            } else if (isUpgrade) {
              buttonColor = 'success'
              buttonText = 'Upgrade to This Plan'
              actionType = 'upgrade'
            } else if (isDowngrade) {
              buttonColor = 'warning'
              buttonText = 'Downgrade to This Plan'
              actionType = 'downgrade'
            } else if (isSamePrice) {
              buttonColor = 'info'
              buttonText = 'Switch to This Plan'
              actionType = 'switch'
            } else if (hasSubscription) {
              buttonText = 'Change to This Plan'
              actionType = 'subscribe'
            }

            return (
              <CCol key={plan.id} xs={12} md={6} lg={4}>
                <CCard className={`h-100 shadow-sm ${isCurrentPlan ? 'border-primary' : ''}`}>
                  <CCardBody className="d-flex flex-column">
                    {isCurrentPlan && (
                      <CBadge color="primary" className="mb-2 align-self-start">
                        Current Plan
                      </CBadge>
                    )}

                    <CCardTitle className="h4 mb-3">{plan.name}</CCardTitle>

                    <div className="h2 mb-3 text-primary">
                      {formatPrice(plan.price, plan.currency)}
                      <small className="text-muted fs-6">/{plan.interval}</small>
                    </div>

                    <CCardText className="text-muted mb-4">{plan.description}</CCardText>

                    {plan.feature && plan.feature.length > 0 && (
                      <div className="mb-4 flex-grow-1">
                        <CListGroup flush>
                          {plan.feature.map((feature, idx) => (
                            <CListGroupItem key={idx} className="border-0 px-0 py-2">
                              <FaCheck className="text-success me-2" size={14} />
                              <span>{feature.name}</span>
                              {feature.limit && (
                                <small className="text-muted ms-2">
                                  ({feature.limit})
                                </small>
                              )}
                            </CListGroupItem>
                          ))}
                        </CListGroup>
                      </div>
                    )}

                    <CButton
                      color={buttonColor}
                      className="w-100"
                      disabled={processingPlanId === plan.id || isCurrentPlan}
                      onClick={() => handleSubscribeOrChange(plan.id, actionType)}
                    >
                      {processingPlanId === plan.id ? (
                        <>
                          <CSpinner size="sm" className="me-2" />
                          Processing...
                        </>
                      ) : (
                        buttonText
                      )}
                    </CButton>
                  </CCardBody>
                </CCard>
              </CCol>
            )
          })}
        </CRow>
      )}

      {/* Info Alert */}
      <CRow className="mt-4">
        <CCol>
          <CAlert color="info" className="d-flex align-items-start">
            <FaHistory className="me-3 mt-1" size={20} />
            <div>
              <strong>Secure Payment Processing</strong>
              <p className="mb-0 small">
                All payments are processed securely through Stripe. Plan changes take effect immediately upon successful payment.
              </p>
            </div>
          </CAlert>
        </CCol>
      </CRow>
    </CContainer>
  )
}

export default AgentSubscription
//   i want to make stripe middleware and a protected route for policies on frontend that checks if user have subscription plan id or active subscription  then it goes to plan schema and take feature value check how many policies can user so check its limitthat how many policies can user add andaccording to that limit user can only add policies 
//  according to plan limit and in frontend there will be protected route for policies which check same thing just for policies route