import React, { useEffect, useState } from 'react'
import {
  CForm,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CToaster,
  CToast,
  CToastBody,
  CToastHeader,
  CFormFeedback,
  CFormSelect,
} from '@coreui/react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { FaSpinner, FaSave, FaEdit } from 'react-icons/fa'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
const API_URL = import.meta.env.VITE_API_URL

const AddClientForm = ({
  existingClient = null,
  isEditMode = false,
  setVisible,
  fetchClients,
  triggerRefresh,
}) => {
  const navigate = useNavigate()
  const [policies, setPolicies] = useState([])
  const [carriers, setCarriers] = useState([])
  const [formData, setFormData] = useState({
    clientName: '',
    clientNumber: '',
    clientEmail: '',
    dob: '',
    clientAddress: '',
    policyId: '',
    carrierId: '',
  })

  const [validated, setValidated] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (existingClient) {
      setFormData({
        clientName: existingClient.clientName || '',
        clientNumber: existingClient.clientNumber || '',
        clientEmail: existingClient.clientEmail || '',
        dob: existingClient.dob ? existingClient.dob.split('T')[0] : '',
        clientAddress: existingClient.clientAddress || '',
        policyId: existingClient.policyId?._id || '',
        carrierId: existingClient.carrierId?._id || '',
      })
    }
  }, [existingClient])

const handleChange = (e) => {
  const { name, value } = e.target
  setFormData({ ...formData, [name]: value })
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


  const fetchPolicies = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.get(`${API_URL}/policy/client-policies`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setPolicies(res.data.policies)
    } catch (err) {
      console.error('Error fetching policies:', err)
    }
  }

  useEffect(() => {
    fetchPolicies()
  }, [])

  const validateForm = () => {
    const errors = []
    // Email validation
    if (!formData.clientEmail.trim()) {
      errors.push('Email is required')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.clientEmail)) {
      errors.push('Please enter a valid email address')
    }

    // In validateForm function, update phone validation:
    if (!formData.clientNumber.trim()) {
      errors.push('Phone number is required')
    } else if (formData.clientNumber.length < 12) {
      errors.push('Phone number must be at least 12 digits')
    }

    return errors
  }


  const handleSubmit = async (e) => {
    e.preventDefault()
     const form = e.currentTarget

  setValidated(true)


  const validationErrors = validateForm()

  
  const isFormValid = form.checkValidity()

 
  if (validationErrors.length > 0 || !isFormValid) {
    e.stopPropagation()
    return
  }
    setLoading(true)
    const token = localStorage.getItem('token')

    try {
      // Prepare data - send null for empty optional fields
      const submitData = {
        ...formData,
        // Convert empty strings to null for optional fields
        policyId: formData.policyId || null,
        carrierId: formData.carrierId || null,
      }

      if (isEditMode && existingClient?._id) {
        await axios.put(`${API_URL}/client/update-client/${existingClient._id}`, submitData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Client updated successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        })
        if (fetchClients) fetchClients()
        setVisible(false)
      } else {
        await axios.post(`${API_URL}/client/add-client`, submitData, {
          headers: { Authorization: `Bearer ${token}` },
        })

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Client added successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        })

        setValidated(false)
        setFormData({
          clientName: '',
          clientNumber: '',
          clientEmail: '',
          dob: '',
          clientAddress: '',
          policyId: '',
          carrierId: '',
        })
        if (triggerRefresh) triggerRefresh()
        setVisible(false)
      }
    } catch (err) {
      console.error('Form submission error:', err)
      
      let errorMessage = 'Something went wrong. Please try again.'
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message.includes('Network Error')) {
        errorMessage = 'Network error. Please check your connection.'
      }

      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#d33',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CCard className="shadow-sm border-0">
        <h4 className="fw-bold p-4 text-primary mb-0">
          {isEditMode ? 'Update Client' : 'Add Client'}
        </h4>

        <CCardBody>
          <CForm
            noValidate
            validated={validated}
            onSubmit={handleSubmit}
            className="needs-validation"
          >
            <fieldset className="border p-3 mb-3 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold d-flex align-items-center gap-1">
                <i className="bi bi-person-lines-fill"></i>
                Client Details
              </legend>

              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel>
                    Full Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="text"
                    name="clientName"
                    placeholder="Enter full name"
                    value={formData.clientName}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a valid name."
                  />
                </CCol>
                <CCol md={6}>
                  <CFormLabel>
                    Email<span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="email"
                    name="clientEmail"
                    placeholder="Enter email"
                    value={formData.clientEmail}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a valid email."
                  />
                </CCol>
              </CRow>

              <CRow>
                <CCol md={6}>
                  <CFormLabel className="mt-2">
                    Phone Number<span className="text-danger">*</span>
                  </CFormLabel>
                  <PhoneInput
                                          country={'pk'}
                                          value={formData.clientNumber}
                                          onChange={(phone) => {
                                            // Extract digits only for backend
                                            const digitsOnly = phone.replace(/\D/g, '')
                                            setFormData({ ...formData, clientNumber: digitsOnly })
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
                                          {/* Show validation messages */}
                      {validated && !formData.clientNumber && (
                        <div className="text-danger small mt-1">Phone number is required</div>
                      )}
                      {validated && formData.clientNumber && formData.clientNumber.length < 12 && (
                        <div className="text-danger small mt-1">
                          Please enter a valid phone number (at least 12 digits)
                        </div>
                      )}
                </CCol>

                <CCol md={6}>
                  <CFormLabel className="mt-2">
                    Date of Birth <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="date"
                    name="dob"
                    placeholder="Enter DOB"
                    value={formData.dob}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a your DOB."
                  />
                </CCol>
              </CRow>
              <CRow className="mb-3">
                <CCol md={12}>
                  <CFormLabel className="mt-2">
                    Address <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormTextarea
                    rows={3}
                    name="clientAddress"
                    placeholder="Enter full address"
                    value={formData.clientAddress}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a valid address."
                  />
                </CCol>
              </CRow>
            </fieldset>

            <fieldset className="border p-3 mb-3 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold d-flex align-items-center gap-1">
                <i className="bi bi-person-lines-fill"></i>
                Assign Policy & Carrier
              </legend>
              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel className="mt-2">Policy</CFormLabel>
                  <CFormSelect 
                    name="policyId" 
                    value={formData.policyId} 
                    onChange={handleChange}
                      
                size="sm"
                  >
                    <option value="">--Select Policy (Optional)--</option>
                    {policies.map((policy) => (
                      <option key={policy._id} value={policy._id}>
                        {policy.policyName}
                      </option>
                    ))}
                  </CFormSelect>
                </CCol>
                <CCol md={6}>
                  <CFormLabel className="mt-2">
                    Carrier Name
                  </CFormLabel>
                  <CFormSelect
                    name="carrierId"
                    value={formData.carrierId}
                    onChange={handleChange}
                      
                size="sm"
                  >
                    <option value="">--Select Carrier (Optional)--</option>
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
                  setVisible(false)
                  if (fetchClients) fetchClients()
                }}
              >
                Cancel
              </CButton>

              <CButton color="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <FaSpinner className="me-2 fa-spin" />
                    {isEditMode ? 'Updating...' : 'Adding...'}
                  </>
                ) : isEditMode ? (
                  <>
                    <FaEdit className="me-2" />
                    Update Client
                  </>
                ) : (
                  <>
                    <FaSave className="me-2" />
                    Save Client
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

export default AddClientForm