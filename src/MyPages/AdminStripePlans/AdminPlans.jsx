// AdminPlans.jsx
import React, { useEffect, useState } from 'react'
import {
  CButton,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CContainer,
  CRow,
  CCol,
  CForm,
  CFormInput,
  CFormTextarea,
  CFormSelect,
  CCard,
  CCardBody,
  CCardTitle,
  CCardText,
  CSpinner,
  CBadge,
  CListGroup,
  CListGroupItem,
  CFormLabel,
} from '@coreui/react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaSave, FaStripe } from 'react-icons/fa'

const AdminPlans = () => {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [currentPlan, setCurrentPlan] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [validatedCreate, setValidatedCreate] = useState(false)
const [validatedEdit, setValidatedEdit] = useState(false)

  const API_URL = import.meta.env.VITE_API_URL

  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    amount: '',

    interval: 'month',
    intervalCount: 1,
    feature: [{ name: 'Can add policies', included: true, limit: '' }],

    metadata: {},
  })

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await axios.get(`${API_URL}/admin/plan/plans`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.data.success) {
        setPlans(response.data.data || [])
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: response.data.message || 'Failed to load plans',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
        })
      }
    } catch (error) {
      console.error('Fetch plans error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to load plans',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      })
    } finally {
      setLoading(false)
    }
  }

const handleCreatePlan = async (e) => {
  e.preventDefault()
  const form = e.currentTarget

  setValidatedCreate(true)

  if (!form.checkValidity()) {
    e.stopPropagation()
    return
  }

  setProcessing(true)

  try {
    const token = localStorage.getItem('token')

    const planData = {
      ...newPlan,
      amount: Math.round(parseFloat(newPlan.amount) * 100),
      feature: newPlan.feature.filter(f => f.name.trim() !== ''),
    }

    const response = await axios.post(
      `${API_URL}/admin/plan/create`,
      planData,
      { headers: { Authorization: `Bearer ${token}` } }
    )

    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: response.data.message,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      })

      setValidatedCreate(false)
      setShowCreateModal(false)
      resetNewPlanForm()
      fetchPlans()
    }
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.response?.data?.message || 'Failed to create plan',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
    })
  } finally {
    setProcessing(false)
  }
}


const handleEditPlan = async (e) => {
  e.preventDefault()
  const form = e.currentTarget

  setValidatedEdit(true)

  if (!form.checkValidity()) {
    e.stopPropagation()
    return
  }

  setProcessing(true)

    try {
      
      const token = localStorage.getItem('token')

      // Convert amount to cents if it's been changed
      const planData = {
        ...currentPlan,
        amount:
          typeof currentPlan.amount === 'string'
            ? Math.round(parseFloat(currentPlan.amount) * 100)
            : currentPlan.amount,
        feature: currentPlan.feature?.filter((f) => f.name.trim() !== ''),
      }

      const response = await axios.put(
        `${API_URL}/admin/plan/update/${currentPlan._id}`,
        planData,
        { headers: { Authorization: `Bearer ${token}` } },
      )

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: response.data.message || 'Plan updated successfully',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
        })


    
    
        setShowEditModal(false)
        setCurrentPlan(null)
        fetchPlans()
      }
    } catch (error) {
      console.error('Edit plan error:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'Failed to update plan',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleDeletePlan = async (planId, isPushedToStripe) => {
    if (isPushedToStripe) {
      Swal.fire({
        icon: 'error',
        title: 'Cannot Delete',
        text: 'Plans that have been pushed to Stripe cannot be deleted',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
      })
      return
    }

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This plan will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.delete(`${API_URL}/admin/plan/delete/${planId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: response.data.message,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
          })
          fetchPlans()
        }
      } catch (error) {
        console.error('Delete plan error:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to delete plan',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
        })
      }
    }
  }

  const handlePushToStripe = async (planId) => {
    const result = await Swal.fire({
      title: 'Push to Stripe?',
      text: 'Once pushed to Stripe, this plan cannot be edited or deleted. Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#5469d4',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, push to Stripe!',
      cancelButtonText: 'Cancel',
    })

    if (result.isConfirmed) {
      try {
        setProcessing(true)
        const token = localStorage.getItem('token')
        const response = await axios.post(
          `${API_URL}/admin/plan/push-to-stripe/${planId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        )

        if (response.data.success) {
          Swal.fire({
            icon: 'success',
            title: 'Success!',
            text: response.data.message || 'Plan successfully pushed to Stripe',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
          })
          fetchPlans()
        }
      } catch (error) {
        console.error('Push to Stripe error:', error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to push plan to Stripe',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
        })
      } finally {
        setProcessing(false)
      }
    }
  }

  const resetNewPlanForm = () => {
    setNewPlan({
      name: '',
      description: '',
      amount: '',

      interval: 'month',
      intervalCount: 1,
      feature: [{ name: '', included: true, limit: '' }],
      metadata: {},
    })
  }

  const openEditModal = (plan) => {
    setCurrentPlan({
      ...plan,
      amount: (plan.amount / 100).toFixed(2), // cents → dollars
      feature: plan.feature?.length
        ? plan.feature
        : [{ name: 'Can add policies', included: true, limit: '' }],
    })
    setShowEditModal(true)
  }

  if (loading) {
    return (
      <CContainer
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: '60vh' }}
      >
        <CSpinner color="primary" />
        <span className="ms-3">Loading plans...</span>
      </CContainer>
    )
  }

  return (
    <CContainer className="py-4">
      <CRow className="mb-4">
        <CCol>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">Subscription Plans</h2>
              <p className="text-muted mb-0">Manage your subscription plans and pricing</p>
            </div>
            <CButton color="primary" onClick={() => setShowCreateModal(true)}>
              <FaPlus className="me-2" />
              Create New Plan
            </CButton>
          </div>
        </CCol>
      </CRow>

      {plans.length === 0 ? (
        <CRow>
          <CCol>
            <CCard className="text-center py-5">
              <CCardBody>
                <div className="mb-4">
                  <div className="bg-light rounded-circle d-inline-flex p-4 mb-3">
                    <FaPlus className="text-muted" size={40} />
                  </div>
                  <h4 className="mb-2">No Plans Found</h4>
                  <p className="text-muted mb-4">
                    You haven't created any subscription plans yet. Create your first plan to start
                    accepting subscriptions.
                  </p>
                  <CButton color="primary" onClick={() => setShowCreateModal(true)}>
                    <FaPlus className="me-2" />
                    Create Your First Plan
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      ) : (
        <CRow className="g-4">
          {plans.map((plan) => (
            <CCol key={plan._id} xs={12} md={6} lg={4}>
              <CCard className="h-100 shadow-sm">
                <CCardBody className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <CCardTitle className="h5 mb-1">{plan.name}</CCardTitle>
                      <div className="h4 mb-0 text-primary">
                        <small className="text-muted fs-6">{plan.amount}</small>
                        <small className="text-muted fs-6">/{plan.interval}</small>
                      </div>
                    </div>
                    <div className="d-flex flex-column align-items-end gap-1">
                      <CBadge color={plan.isActive ? 'success' : 'danger'} shape="rounded-pill">
                        {plan.isActive ? 'Active' : 'Inactive'}
                      </CBadge>
                      {plan.isPushedToStripe && (
                        <CBadge color="info" shape="rounded-pill">
                          <FaStripe className="me-1" />
                          On Stripe
                        </CBadge>
                      )}
                    </div>
                  </div>

                  <CCardText className="text-muted mb-3 small">
                    {plan.description || 'No description provided'}
                  </CCardText>

                  {plan.feature && plan.feature.length > 0 && (
                    <div className="mb-4">
                      <h6 className="mb-2">feature:</h6>
                      <CListGroup flush>
                        {plan.feature.map((feature, idx) => (
                          <CListGroupItem key={idx} className="border-0 px-0 py-1">
                            <div className="d-flex align-items-center">
                              {feature.included ? (
                                <FaCheck className="text-success me-2" size={14} />
                              ) : (
                                <FaTimes className="text-danger me-2" size={14} />
                              )}
                              <span className="small">{feature.name}</span>
                              {feature.limit && (
                                <small className="text-muted ms-auto">{feature.limit}</small>
                              )}
                            </div>
                          </CListGroupItem>
                        ))}
                      </CListGroup>
                    </div>
                  )}

                  <div className="mt-auto">
                    {plan.stripePriceId && (
                      <div className="mb-3">
                        <small className="text-muted d-block">
                          <strong>Stripe Price ID:</strong>
                        </small>
                        <small className="text-muted font-monospace">{plan.stripePriceId}</small>
                      </div>
                    )}

                    <div className="d-flex gap-2 flex-wrap">
                      {!plan.isPushedToStripe ? (
                        <>
                          <CButton
                            color="primary"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(plan)}
                          >
                            <FaEdit className="me-1" />
                            Edit
                          </CButton>
                          <CButton
                            color="danger"
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeletePlan(plan._id, plan.isPushedToStripe)}
                          >
                            <FaTrash className="me-1" />
                            Delete
                          </CButton>
                          <CButton
                            color="success"
                            size="sm"
                            className="w-100"
                            onClick={() => handlePushToStripe(plan._id)}
                          >
                            <FaStripe className="me-1" />
                            Push to Stripe
                          </CButton>
                        </>
                      ) : (
                        <CBadge color="secondary" className="p-2 w-100 text-center">
                          Locked - Cannot Edit or Delete
                        </CBadge>
                      )}
                    </div>
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          ))}
        </CRow>
      )}

      {/* Create Plan Modal */}
      <CModal visible={showCreateModal} onClose={() => setShowCreateModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Create New Subscription Plan</CModalTitle>
        </CModalHeader>
        <CModalBody>
       <CForm
  noValidate
  validated={validatedCreate}
  onSubmit={handleCreatePlan}
>

            <CRow className="g-3">
              <CCol md={12}>
                <CFormLabel>
                  Plan Name <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  placeholder="e.g., Basic Plan"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                  required
                  feedbackInvalid="Please provide a Name."
                />
              </CCol>

              <CCol md={12}>
                <CFormLabel>
                  Description <span className="text-danger">*</span>
                </CFormLabel>
                <CFormTextarea
                  placeholder="Describe what this plan includes..."
                  value={newPlan.description}
                  onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                  rows={3}
                  required
                  feedbackInvalid="Please provide a Descrption."
                />
              </CCol>

              <CCol md={6}>
                <CFormLabel>
                  Price (in dollars) <span className="text-danger">*</span>
                </CFormLabel>
                <CFormInput
                  type="number"
                  step="0.01"
                  placeholder="e.g., 29.99"
                  value={newPlan.amount}
                  onChange={(e) => setNewPlan({ ...newPlan, amount: e.target.value })}
                  required
                  feedbackInvalid="Please provide a Price."
                />
              </CCol>

              <CCol md={6}>
                <CFormLabel>
                  Billing Interval <span className="text-danger">*</span>
                </CFormLabel>
                <CFormSelect
                  value={newPlan.interval}
                  onChange={(e) => setNewPlan({ ...newPlan, interval: e.target.value })}
                >
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </CFormSelect>
              </CCol>

              {/* Feature Section */}
              <CCol xs={12}>
                <div className="border-top pt-3">
                  <CRow className="g-2 align-items-center">
                    <CCol md={6}>
                      <CFormLabel>
                        Features <span className="text-danger">*</span>
                      </CFormLabel>
                      <CFormInput value="Can add policies" disabled />
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel>
                        Limit <span className="text-danger">*</span>
                      </CFormLabel>
                      <CFormInput
                        type="number"
                        placeholder="e.g. 10"
                        value={newPlan.feature[0].limit}
                        onChange={(e) =>
                          setNewPlan({
                            ...newPlan,
                            feature: [
                              {
                                name: 'Can add policies',
                                included: true,
                                limit: e.target.value,
                              },
                            ],
                          })
                        }
                        required
                        feedbackInvalid="Please provide limit."
                      />
                    </CCol>
                  </CRow>
                </div>
              </CCol>
            </CRow>
            <CModalFooter>
          <CButton
            color="secondary"
            onClick={() => setShowCreateModal(false)}
            disabled={processing}
          >
            Cancel
            
          </CButton>
        <CButton color="primary" type="submit" disabled={processing}>

            {processing ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Creating...
              </>
            ) : (
              <>
                <FaSave className="me-2" />
                Create Plan
              </>
            )}
          </CButton>
        </CModalFooter>
          </CForm>
        </CModalBody>
        
      </CModal>

      {/* Edit Plan Modal */}
      <CModal visible={showEditModal} onClose={() => setShowEditModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>Edit Subscription Plan</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {currentPlan && (
    <CForm
  noValidate
  validated={validatedEdit}
  onSubmit={handleEditPlan}
>

              <CRow className="g-3">
                <CCol md={12}>
                   <CFormLabel>
                  Plan Name <span className="text-danger">*</span>
                </CFormLabel>
                  <CFormInput
                    
                    value={currentPlan.name}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, name: e.target.value })}
                    required
                    feedbackInvalid="Please provide a Name."
                  />
                </CCol>

                <CCol md={12}>
                   <CFormLabel>
                 Description <span className="text-danger">*</span>
                </CFormLabel>
                  <CFormTextarea
                    
                    value={currentPlan.description}
                    onChange={(e) =>
                      setCurrentPlan({ ...currentPlan, description: e.target.value })
                    }
                    rows={3}
                    required
                    feedbackInvalid="Please provide a description."
                  />
                </CCol>

                <CCol md={6}>
                   <CFormLabel>
                 Price <span className="text-danger">*</span>
                </CFormLabel>
                  <CFormInput
                   
                    type="number"
                    step="0.01"
                    value={currentPlan.amount}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, amount: e.target.value })}
                    required
                    feedbackInvalid="Please provide a Price."
                  />
                </CCol>

                <CCol md={6}>
                   <CFormLabel>
                  Billing Interval <span className="text-danger">*</span>
                </CFormLabel>
                  <CFormSelect
                
                    value={currentPlan.interval}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, interval: e.target.value })}
                  >
                    <option value="month">Monthly</option>
                    <option value="year">Yearly</option>
                  </CFormSelect>
                </CCol>
                {/* feature Section */}
                <CCol xs={12}>
                  <div className="border-top pt-3">
               

                    <CRow className="g-2 align-items-center">
                      <CCol md={6}>
                        <CFormInput label="Feature" value="Can add policies" disabled />
                      </CCol>

                      <CCol md={6}>
                          <CFormLabel>
                  Limit <span className="text-danger">*</span>
                </CFormLabel>
                        <CFormInput
                      
                          type="number"
                          value={currentPlan.feature[0].limit}
                          onChange={(e) =>
                            setCurrentPlan({
                              ...currentPlan,
                              feature: [
                                {
                                  name: 'Can add policies',
                                  included: true,
                                  limit: e.target.value,
                                },
                              ],
                            })
                          }
                          required
                          feedbackInvalid="Please provide a limit."
                        />
                      </CCol>
                    </CRow>
                  </div>
                </CCol>
              </CRow>
               <CModalFooter>
          <CButton color="secondary" onClick={() => setShowEditModal(false)} disabled={processing}>
            Cancel
          </CButton>
         <CButton color="primary" type="submit" disabled={processing}>

            {processing ? (
              <>
                <CSpinner size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              <>
                {' '}
              <i className="fas fa-journal-whills"></i>

                <FaSave className="me-2" />
                Save Changes
              </>
            )}
          </CButton>
        </CModalFooter>
            </CForm>
          )}
        </CModalBody>
       
      </CModal>
    </CContainer>
  )
}

export default AdminPlans
