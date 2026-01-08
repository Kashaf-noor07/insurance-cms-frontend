import React, { useEffect, useState } from 'react'
import {
  CForm,
  CFormInput,
  CFormLabel,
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
  CFormCheck,
} from '@coreui/react'
import axios from 'axios'
import Swal from 'sweetalert2'
import { FaSpinner, FaSave, FaEdit } from 'react-icons/fa'
import PhoneInput from 'react-phone-input-2'
import 'react-phone-input-2/lib/style.css'
const API_URL = import.meta.env.VITE_API_URL

const AddCarrierForm = ({
  existingCarrier = null,
  isEditMode = false,
  setVisible,
  fetchCarriers,
  triggerRefresh,
}) => {
  const [formData, setFormData] = useState({
    carrierName: '',
    phone: '',
    portalLink: '',
   
  })

  const [validated, setValidated] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [agents, setAgents] = useState([])

  useEffect(() => {
    // If editing, populate the form with existing data
    if (existingCarrier) {
      setFormData({
        carrierName: existingCarrier.carrierName || '',
        phone: existingCarrier.phone || '',
        portalLink: existingCarrier.portalLink || '',
       
      })
    }
  }, [existingCarrier])

 

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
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
    const validateForm = () => {
    const errors = []
    if (!formData.phone.trim()) {
      errors.push('Phone number is required')
    } else if (formData.phone.length < 12) {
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
      if (isEditMode && existingCarrier?._id) {
        await axios.put(`${API_URL}/carrier/update/${existingCarrier._id}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Carrier updated successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        })
        if (fetchCarriers) fetchCarriers()
        setVisible(false)
      } else {
        await axios.post(`${API_URL}/carrier/add-carrier`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'Carrier added successfully!',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        })
        setValidated(false)
        setFormData({
          carrierName: '',
          phone: '',
          portalLink: '',
         
        })
        if (triggerRefresh) triggerRefresh()
        setVisible(false)
      }
    } catch (err) {
      console.error(err)
      showToast('Error', err.response?.data?.message || 'Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CCard className="border-0">
        <h4 className="fw-bold p-2  mb-0">{isEditMode ? 'Update Carrier' : 'Add Carrier'}</h4>

        <CCardBody>
          <CForm
            noValidate
            validated={validated}
            onSubmit={handleSubmit}
            className="needs-validation"
          >
            <fieldset className="border p-3 mb-3 rounded">
              <legend className="float-none w-auto px-2 text-primary fs-6 fw-semibold">
                Carrier <span className="text-danger">*</span>
              </legend>
              <CRow className="mb-3">
                <CCol md={6}>
                  <CFormLabel>
                    Carrier Name <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="text"
                    name="carrierName"
                    placeholder="Enter carrier name"
                    value={formData.carrierName}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a carrier name."
                  />
                </CCol>
               <CCol md={6}>
                                <CFormLabel className="mt-2">
                                  Phone Number<span className="text-danger">*</span>
                                </CFormLabel>
                                <PhoneInput
                                                        country={'pk'}
                                                        value={formData.phone}
                                                        onChange={(phone) => {
                                                          // Extract digits only for backend
                                                          const digitsOnly = phone.replace(/\D/g, '')
                                                          setFormData({ ...formData, phone: digitsOnly })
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
                                    {validated && !formData.phone && (
                                      <div className="text-danger small mt-1">Phone number is required</div>
                                    )}
                                    {validated && formData.phone && formData.phone.length < 12 && (
                                      <div className="text-danger small mt-1">
                                        Please enter a valid phone number (at least 12 digits)
                                      </div>
                                    )}
                              </CCol>

              
              </CRow>

              <CRow className="mb-3">
                

                <CCol md={12}>
                  <CFormLabel>
                    Portal Link <span className="text-danger">*</span>
                  </CFormLabel>
                  <CFormInput
                    type="url"
                    name="portalLink"
                    placeholder="Enter portal link"
                    value={formData.portalLink}
                    onChange={handleChange}
                    required
                    feedbackInvalid="Please provide a valid URL."
                  />
                </CCol>
              </CRow>
            </fieldset>
           
            <div className="d-flex justify-content-end gap-2 mt-3">
              <CButton
                type="button"
                color="secondary"
                onClick={() => {
                  setVisible(false)
                  if (fetchCarriers) fetchCarriers()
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
                    Update Carrier
                  </>
                ) : (
                  <>
                    <FaSave className="me-2" />
                    Save Carrier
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

export default AddCarrierForm
