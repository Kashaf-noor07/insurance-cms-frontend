// AgentSubscription.jsx
// import React, { useEffect, useState } from 'react'
// import {
//   CButton,
//   CContainer,
//   CRow,
//   CCol,
//   CCard,
//   CCardBody,
//   CCardTitle,
//   CCardText,
//   CSpinner,
//   CBadge,
//   CListGroup,
//   CListGroupItem,
//   CAlert,
// } from '@coreui/react'
// import axios from 'axios'
// import Swal from 'sweetalert2'
// import { FaCheck, FaShieldAlt, FaCreditCard, FaHistory } from 'react-icons/fa'

// const AgentSubscription = () => {
//   const [plans, setPlans] = useState([])
//   const [currentSubscription, setCurrentSubscription] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [processingPlanId, setProcessingPlanId] = useState(null)

//   const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

//   useEffect(() => {
//     fetchPlans()
//     fetchCurrentSubscription()
//   }, [])

//   const fetchPlans = async () => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await axios.get(`${API_URL}/stripe/plans`, {
//         headers: { Authorization: `Bearer ${token}` },
//       })

//       if (response.data.success) {
//         setPlans(response.data.plans || [])
//       }
//     } catch (error) {
//       console.error('Fetch plans error:', error)
//       Swal.fire({
//         icon: 'error',
//         title: 'Error',
//         text: error.response?.data?.error || 'Failed to load plans',
//         toast: true,
//         position: 'top-end',
//         showConfirmButton: false,
//         timer: 3000,
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   const fetchCurrentSubscription = async () => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await axios.get(`${API_URL}/stripe/subscription`, {
//         headers: { Authorization: `Bearer ${token}` },
//       })

//       if (response.data.success) {
//         setCurrentSubscription(response.data.subscription)
//       }
//     } catch (error) {
//       console.error('Fetch subscription error:', error)
//     }
//   }

//   const handleSubscribe = async (planId) => {
//     try {
//       setProcessingPlanId(planId)

//       const token = localStorage.getItem('token')

//       const response = await axios.post(
//         `${API_URL}/stripe/create-checkout-session`,
//         { planId },
//         { headers: { Authorization: `Bearer ${token}` } },
//       )

//       if (response.data.success) {
//         // Redirect to Stripe checkout
//         window.location.href = response.data.url
//       }
//     } catch (error) {
//       console.error('Subscribe error:', error)
//       Swal.fire({
//         icon: 'error',
//         title: 'Error',
//         text: error.response?.data?.error || 'Failed to create checkout session',
//         toast: true,
//         position: 'top-end',
//         showConfirmButton: false,
//         timer: 3000,
//       })
//       setProcessingPlanId(null)
//     }
//   }

//   const handleChangePlan = async (planId) => {
//     const result = await Swal.fire({
//       title: 'Change Subscription Plan?',
//       text: 'Your subscription will be updated immediately and billing may be adjusted according to plan.',
//       icon: 'warning',
//       showCancelButton: true,
//       confirmButtonColor: '#0d6efd',
//       cancelButtonColor: '#6c757d',
//       confirmButtonText: 'Yes, change plan',
//       cancelButtonText: 'Cancel',
//     })

//     if (!result.isConfirmed) return

//     try {
//       setProcessingPlanId(planId)

//       const token = localStorage.getItem('token')

//       const response = await axios.post(
//         `${API_URL}/stripe/change-plan`,
//         { newPlanId: planId },
//         { headers: { Authorization: `Bearer ${token}` } },
//       )

//       if (response.data.success) {
//         Swal.fire({
//           icon: 'success',
//           title: 'Plan Updated',
//           text: response.data.message,
//           toast: true,
//           position: 'top-end',
//           showConfirmButton: false,
//           timer: 3000,
//         })

//         // refresh subscription UI
//         fetchCurrentSubscription()
//       }
//     } catch (error) {
//       console.error('Change plan error:', error)
//       Swal.fire({
//         icon: 'error',
//         title: 'Error',
//         text: error.response?.data?.error || 'Failed to change plan',
//         toast: true,
//         position: 'top-end',
//         showConfirmButton: false,
//         timer: 3000,
//       })
//     } finally {
//       setProcessingPlanId(null)
//     }
//   }

//   const handleCancelSubscription = async () => {
//     const result = await Swal.fire({
//       title: 'Cancel Subscription?',
//       text: 'Your subscription will remain active until the end of the current billing period.',
//       icon: 'warning',
//       showCancelButton: true,
//       confirmButtonColor: '#d33',
//       cancelButtonColor: '#6c757d',
//       confirmButtonText: 'Yes, cancel it',
//       cancelButtonText: 'Keep subscription',
//     })

//     if (result.isConfirmed) {
//       try {
//         const token = localStorage.getItem('token')
//         const response = await axios.post(
//           `${API_URL}/stripe/cancel-subscription`,
//           {},
//           { headers: { Authorization: `Bearer ${token}` } },
//         )

//         if (response.data.success) {
//           Swal.fire({
//             icon: 'success',
//             title: 'Subscription Canceled',
//             text: response.data.message,
//             toast: true,
//             position: 'top-end',
//             showConfirmButton: false,
//             timer: 3000,
//           })
//           fetchCurrentSubscription()
//         }
//       } catch (error) {
//         console.error('Cancel error:', error)
//         Swal.fire({
//           icon: 'error',
//           title: 'Error',
//           text: error.response?.data?.error || 'Failed to cancel subscription',
//           toast: true,
//           position: 'top-end',
//           showConfirmButton: false,
//           timer: 3000,
//         })
//       }
//     }
//   }

//   const handleReactivateSubscription = async () => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await axios.post(
//         `${API_URL}/stripe/reactivate-subscription`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } },
//       )

//       if (response.data.success) {
//         Swal.fire({
//           icon: 'success',
//           title: 'Subscription Reactivated',
//           text: response.data.message,
//           toast: true,
//           position: 'top-end',
//           showConfirmButton: false,
//           timer: 3000,
//         })
//         fetchCurrentSubscription()
//       }
//     } catch (error) {
//       console.error('Reactivate error:', error)
//       Swal.fire({
//         icon: 'error',
//         title: 'Error',
//         text: error.response?.data?.error || 'Failed to reactivate subscription',
//         toast: true,
//         position: 'top-end',
//         showConfirmButton: false,
//         timer: 3000,
//       })
//     }
//   }

//   const handleManageBilling = async () => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await axios.post(
//         `${API_URL}/stripe/create-portal-session`,
//         {},
//         { headers: { Authorization: `Bearer ${token}` } },
//       )

//       if (response.data.success) {
//         window.location.href = response.data.url
//       }
//     } catch (error) {
//       console.error('Portal error:', error)
//       Swal.fire({
//         icon: 'error',
//         title: 'Error',
//         text: error.response?.data?.error || 'Failed to open billing portal',
//         toast: true,
//         position: 'top-end',
//         showConfirmButton: false,
//         timer: 3000,
//       })
//     }
//   }
//   // 🔹 Active & pending plans
//   const activePlanId = currentSubscription?.planDetails?._id
//   const pendingPlan = currentSubscription?.pendingPlanDetails
//   const pendingPlanDate = currentSubscription?.pendingPlanStartDate

//   const formatPrice = (amountInCents, currency = 'usd') => {
//     const amount = amountInCents / 100
//     return new Intl.NumberFormat('en-US', {
//       style: 'currency',
//       currency: currency.toUpperCase(),
//     }).format(amount)
//   }

//   const formatDate = (date) => {
//     if (!date) return 'N/A'
//     return new Date(date).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric',
//     })
//   }

//   const getStatusBadgeColor = (status) => {
//     switch (status) {
//       case 'active':
//         return 'success'
//       case 'active_canceling':
//         return 'warning'
//       case 'trialing':
//         return 'info'
//       case 'past_due':
//         return 'danger'
//       case 'canceled':
//         return 'secondary'
//       default:
//         return 'secondary'
//     }
//   }

//   if (loading) {
//     return (
//       <CContainer
//         className="d-flex justify-content-center align-items-center"
//         style={{ minHeight: '60vh' }}
//       >
//         <CSpinner color="primary" />
//         <span className="ms-3">Loading subscription plans...</span>
//       </CContainer>
//     )
//   }

//   return (
//     <CContainer className="py-4">
//       {/* Current Subscription Section */}
//       {currentSubscription?.hasActiveSubscription && (
//         <CRow className="mb-4">
//           <CCol>
//             <CCard className="border-primary">
//               <CCardBody>
//                 <div className="d-flex justify-content-between align-items-start mb-3">
//                   <div>
//                     <h4 className="mb-2">
//                       <FaShieldAlt className="me-2 text-primary" />
//                       Current Subscription
//                     </h4>
//                     <CBadge
//                       color={getStatusBadgeColor(currentSubscription.status)}
//                       className="me-2"
//                     >
//                       {currentSubscription.status}
//                     </CBadge>
//                     {currentSubscription.cancelAtPeriodEnd && (
//                       <CBadge color="warning">
//                         Cancels on {formatDate(currentSubscription.endDate)}
//                       </CBadge>
//                     )}
//                   </div>
//                   <div className="text-end">
//                     <h3 className="text-primary mb-0">
//                       {currentSubscription.planName || 'Active Plan'}
//                     </h3>
//                   </div>
//                 </div>
//                 {pendingPlan && (
//                   <CAlert color="warning" className="mt-3">
//                     Your plan will change to <strong>{pendingPlan.name}</strong> on{' '}
//                     <strong>{formatDate(pendingPlanDate)}</strong>. Until then, you will keep your
//                     current plan features.
//                   </CAlert>
//                 )}

//                 <CRow className="mb-3">
//                   <CCol md={4}>
//                     <small className="text-muted">Start Date</small>
//                     <div className="fw-bold">{formatDate(currentSubscription.startDate)}</div>
//                   </CCol>
//                   <CCol md={4}>
//                     <small className="text-muted">Renewal Date</small>
//                     <div className="fw-bold">{formatDate(currentSubscription.endDate)}</div>
//                   </CCol>
//                   <CCol md={4}>
//                     <small className="text-muted">Status</small>
//                     <div className="fw-bold text-capitalize">{currentSubscription.status}</div>
//                   </CCol>
//                 </CRow>

//                 {currentSubscription.planDetails && (
//                   <div className="mb-3">
//                     <h6>Plan Features:</h6>
//                     <CListGroup flush>
//                       {currentSubscription.planDetails.features?.map((feature, idx) => (
//                         <CListGroupItem key={idx} className="border-0 px-0 py-1">
//                           <FaCheck className="text-success me-2" size={14} />
//                           <span>{feature.name}</span>
//                           {feature.limit && (
//                             <small className="text-muted ms-2">
//                               ({feature.limit} {feature.unit})
//                             </small>
//                           )}
//                         </CListGroupItem>
//                       ))}
//                     </CListGroup>
//                   </div>
//                 )}

//                 <div className="d-flex gap-2 flex-wrap">
//                   <CButton color="primary" variant="outline" onClick={handleManageBilling}>
//                     <FaCreditCard className="me-2" />
//                     Manage Billing
//                   </CButton>

//                   {currentSubscription.cancelAtPeriodEnd ? (
//                     <CButton color="success" onClick={handleReactivateSubscription}>
//                       Reactivate Subscription
//                     </CButton>
//                   ) : (
//                     <CButton color="danger" variant="outline" onClick={handleCancelSubscription}>
//                       Cancel Subscription
//                     </CButton>
//                   )}
//                 </div>
//               </CCardBody>
//             </CCard>
//           </CCol>
//         </CRow>
//       )}

//       {/* Available Plans Section */}
//       <CRow className="mb-4">
//         <CCol>
//           <h2 className="mb-3">
//             {currentSubscription?.hasActiveSubscription ? 'Upgrade Your Plan' : 'Choose Your Plan'}
//           </h2>
//           <p className="text-muted">Select the plan that best fits your needs</p>
//         </CCol>
//       </CRow>

//       {plans.length === 0 ? (
//         <CAlert color="info">
//           <h5>No Plans Available</h5>
//           <p className="mb-0">
//             There are currently no subscription plans available. Please check back later.
//           </p>
//         </CAlert>
//       ) : (
//         <CRow className="g-4">
//           {plans.map((plan) => {
//             const isCurrentPlan = currentSubscription?.planDetails?._id === plan.id
//             const isCanceling = currentSubscription?.cancelAtPeriodEnd

//             const hasSubscription = currentSubscription?.hasActiveSubscription

//             const currentPrice = currentSubscription?.planDetails?.price

//             const isUpgrade = hasSubscription && plan.price > currentPrice
//             const isDowngrade = hasSubscription && plan.price < currentPrice

//             const isScheduledPlan = pendingPlan && plan.id === pendingPlan._id

//             const isSamePrice =
//               hasSubscription &&
//               plan.price === currentSubscription?.planDetails?.amount &&
//               plan.id !== currentSubscription?.planDetails?._id

//             return (
//               <CCol key={plan.id} xs={12} md={6} lg={4}>
//                 <CCard className={`h-100 shadow-sm ${isCurrentPlan ? 'border-primary' : ''}`}>
//                   <CCardBody className="d-flex flex-column">
//                     {isCurrentPlan && (
//                       <CBadge color="primary" className="mb-2 align-self-start">
//                         Current Plan
//                       </CBadge>
//                     )}

//                     <CCardTitle className="h4 mb-3">{plan.name}</CCardTitle>

//                     <div className="h2 mb-3 text-primary">
//                       {formatPrice(plan.price, plan.currency)}
//                       <small className="text-muted fs-6">/{plan.interval}</small>
//                     </div>

//                     <CCardText className="text-muted mb-4">{plan.description}</CCardText>

//                     {plan.features && plan.features.length > 0 && (
//                       <div className="mb-4 flex-grow-1">
//                         <CListGroup flush>
//                           {plan.features.map((feature, idx) => (
//                             <CListGroupItem key={idx} className="border-0 px-0 py-2">
//                               <FaCheck className="text-success me-2" size={14} />
//                               <span>{feature.name}</span>
//                               {feature.limit && (
//                                 <small className="text-muted ms-2">
//                                   ({feature.limit} {feature.unit})
//                                 </small>
//                               )}
//                             </CListGroupItem>
//                           ))}
//                         </CListGroup>
//                       </div>
//                     )}
//                     <CButton
//                       color={
//                         isUpgrade
//                           ? 'success'
//                           : isDowngrade
//                             ? 'warning'
//                             : isSamePrice
//                               ? 'info'
//                               : 'primary'
//                       }
//                       className="w-100"
//                       disabled={processingPlanId === plan.id || isCurrentPlan || isScheduledPlan}
//                       onClick={() => {
//                         if (!hasSubscription) {
//                           handleSubscribe(plan.id)
//                         } else if (isUpgrade || isDowngrade) {
//                           handleChangePlan(plan.id)
//                         }
//                       }}
//                     >
//                       {processingPlanId === plan.id ? (
//                         <>
//                           <CSpinner size="sm" className="me-2" />
//                           {!hasSubscription
//                             ? 'Processing...'
//                             : isUpgrade
//                               ? 'Upgrading...'
//                               : isDowngrade
//                                 ? 'Downgrading...'
//                                 : isSamePrice
//                                   ? 'Switching...'
//                                   : 'Processing...'}
//                         </>
//                       ) : !hasSubscription ? (
//                         'Subscribe'
//                       ) : isCurrentPlan ? (
//                         'Current Plan'
//                       ) : isUpgrade ? (
//                         'Upgrade Plan'
//                       ) : isDowngrade ? (
//                         'Downgrade Plan'
//                       ) : isSamePrice ? (
//                         'Switch Plan'
//                       ) : (
//                         'Subscribe'
//                       )}
//                     </CButton>
//                   </CCardBody>
//                 </CCard>
//               </CCol>
//             )
//           })}
//         </CRow>
//       )}

//       {/* Info Alert */}
//       <CRow className="mt-4">
//         <CCol>
//           <CAlert color="info" className="d-flex align-items-start">
//             <FaHistory className="me-3 mt-1" size={20} />
//             <div>
//               <strong>Secure Payment Processing</strong>
//               <p className="mb-0 small">
//                 All payments are processed securely through Stripe. You can cancel or change your
//                 subscription at any time.
//               </p>
//             </div>
//           </CAlert>
//         </CCol>
//       </CRow>
//     </CContainer>
//   )
// }

// export default AgentSubscription

// Jab user apna plan change karta hai, to purane plan ki saari facilities/features replace ho jati hain aur sirf naye plan ki facilities apply hoti hain.

// Stripe features manage nahi karta, wo sirf billing handle karta hai.
// Plan ki facilities (jaise limits, permissions, access, quotas) application level par control hoti hain.

// Is liye:updates inmmediately to do all plan data to null planename ,plandId, etc to null

// Old plan ke features remove.

// New plan ke features apply.

// User ko hamesha current active plan ke according access milta hai.
// the whole setup should be admin create a plan it stored in db admin can edit all plan details and delete plan  then afteradmin  push plan to stripe if that plan have 0 subscription until then admin can edit or
// delete that plan but after that plan have even 1 subscription admin cant update or delete plan now at agent side agent see all those plans that is pushed to stripe by admin the agent subscribes them
// he agent will have access according to plans data stored in db ,agent can down grade or upgrade plan and if the plans have same prices then agent can switch plan then only plan data change in db like priceId plan name
// everything etc it doesnt do anything with stripe payment bcz prices are same when user cancel a plan db the db will hace activecncel status and user can have access to features until the biling data
// when user upgrade plan the charge diifference will be cut and db updates and save upgrade plan upgrade plan info the prvious plan info will be removed it can have acces according to update plan now if he downgrade plan the
// the cheap price will be cut on next biling date and in db current plan changes to downgrade plan info like priceid etc the agent will have access according to plan in db at a time there will be only one plan and agent will have access
// according to that plan

// 1. Admin Plan Management
// The Admin creates subscription plans in the system.
// Each plan is stored in the database with:
// Name ,Price,Interval (monthly / yearly),Features,Stripe Product ID & Price ID (after pushing to Stripe) etc
// Admin Edit / Delete Rules
// If a plan has zero active subscriptions:
// ✅ Admin can edit the plan
// ✅ Admin can delete the plan
// ✅ Admin can push the plan to Stripe.on frontend there will be push to stripe button
// If a plan has at least one active subscription:
// ❌ Admin cannot edit the plan
// ❌ Admin cannot delete the plan
// He can only edit or delete before pushing to stripe and after pushing until only then when the plan has 0 subscription
// (This prevents breaking existing subscriptions in Stripe)
// No change after that

//  Agent (User) Plan Visibility
// Agents can only see plans that are pushed to Stripe and active
// Draft or inactive plans are not visible to agents

// 3. Agent Subscription Flow
// New Subscription
// Agent selects a plan
// Stripe Checkout is used
// Payment is handled by Stripe
// On success:
// Subscription is created in Stripe
// Plan details are saved in the database
// Agent gets access to features based on the plan stored in DB
// 4. Upgrade & Downgrade Behavior
// Upgrade (Higher Price Plan)
// Happens immediately
// Stripe: will charge whole amount of new plan not the difference of price t
// Database:
// Old plan data is replaced with the new upgraded plan
// Agent gets immediate access to upgraded features
// Billing cycle remains the same
// ✅ Previous plan info is removed
// ✅ Only one active plan exists at any time

// Downgrade (Lower Price Plan)
// No immediate charge or refund
// Stripe: will charge whole amount of downgrade plan immediately
// Database:
// Current plan is updated to the downgraded plan
// Agent access is always based on the plan stored in DB
// so he will have features of down graded plan immediately and loses access to current plan features even he had days
// Only one plan exists at any moment

// 3)Same Price Plan Switch
// If two plans have the same price:
// No Stripe payment change is required
// Only the plan data in DB is updated
// Stripe Price ID  change plan name everything, but billing amount stays the same
// Agent access updates immediately based on the new plan’s features

// 5. Subscription Cancellation
// When an agent cancels:
// Subscription status should be none in the database
// plan details become null every plan detail
// Access is revoked imediately 
// subscription id plan price id every thing becomes null immediately 
// he loses all features 



// if he cancel the plan and after that subscribe another plan db will update to the plan he subscribed not to the canceled plan
// active cancelling
// agent will have access feature according to subscribed plan

// 6. Access Control (Very Important)
// At any time, an agent has:
// ✅ Only one active plan
// ✅ Access strictly based on the plan stored in the database
// Stripe is used only for billing
// The database is the single source of truth for:
// Features
// Limits
// // Permissions
// ill protect my route after that with database plans data like if he has an active subscription or priceid or priceplan he will have that features according to plans its a later thing






// gent Subscription Flow (Simple Explanation)
// 1. New Subscription
// Agent selects a subscription plan
// Stripe Checkout is opened
// Payment is handled by Stripe
// After successful payment:
// A subscription is created in Stripe
// Plan details are saved in the database
// Agent gets access to features based on the plan stored in the database

// 2. Upgrade Plan (Higher Price
// Upgrade happens immediately
// Stripe:
// create checkout session
// Charges the full amount of the new plan(Not the price difference)
// Database:
// Old plan data is completely removed
// New upgraded plan data is saved
// Agent:
// Gets immediate access to upgraded features
// Billing cycle:
// Remains the same
// At any time:
// ✅ Only one active plan exists

// 3. Downgrade Plan (Lower Price)
// Downgrade also happens immediately
// Stripe:
// create checkout session
// Charges the full amount of the downgraded plan immediately
// Database:
// Current plan is replaced with the downgraded plan
// Agent:Immediately loses access to old plan features
// Immediately gets access to downgraded plan features
// Even if some days were left on the previous plan
// At any time:
// ✅ Only one plan exists

// 4. Same Price Plan Switch
// If two plans have the same price:
// Stripe chokout open 
// charge agin that amount
// Database:
// Plan data is updated (plan name, price ID, features, etc.)
// Stripe:
// Price ID changes, but billing amount stays the same
// Agent:Access updates immediately based on the new plan’s features

// 5. Subscription Cancellation
// When an agent cancels the subscription:
// Subscription status becomes none in the database
// All plan details become null
// Plan ID
// Price ID
// Subscription ID
// Stripe subscription is canceled immediately
// Agent:Loses all access immediately
// All features are revoked instantly
