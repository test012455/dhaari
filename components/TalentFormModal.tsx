import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, CreditCard, ArrowRight, Upload, Star } from 'lucide-react';
import Button from './ui/Button';

interface TalentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: string;
}

const TalentFormModal: React.FC<TalentFormModalProps> = ({ isOpen, onClose, initialRole }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(initialRole || '');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    role: initialRole || '',
    roleOther: '',
    description: ''
  });

  useEffect(() => {
    if (initialRole) {
      setSelectedRole(initialRole);
      setFormData(f => ({ ...f, role: initialRole }));
    }
  }, [initialRole]);

  const roles = [
    "Actor", "Director", "Writer", "Cinematographer",
    "Musician", "Editor", "Designer", "Dancer", "Other"
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target as any;
    setFormData({ ...formData, [name]: value });
    if (formErrors[name]) setFormErrors({ ...formErrors, [name]: '' });
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.firstName.trim()) errors.firstName = 'First Name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last Name is required';
    if (!formData.phone.trim()) errors.phone = 'Phone Number is required';
    else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) errors.phone = 'Invalid phone number';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email address';
    if (!formData.address.trim()) errors.address = 'Address is required';
    if (!formData.role.trim()) errors.role = 'Please select a role';
    if (formData.role === 'Other' && !formData.roleOther.trim()) errors.roleOther = 'Please specify your role';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);

    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedRole = formData.role === 'Other' ? 'others' : (formData.role || '').toLowerCase();

    const payload = {
      firstname: formData.firstName,
      lastname: formData.lastName,
      contact_no: formData.phone,
      email: normalizedEmail,
      address: formData.address,
      role: normalizedRole,
      other_description: formData.role === 'Other' ? formData.roleOther : formData.description
    };

    try {
      const backendBase = (import.meta as any).env.VITE_API_URL || 'http://localhost:5000';
      const backendUrl = `${backendBase.replace(/\/$/, '')}/data`;

      const res = await fetch(backendUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setIsSubmitted(true);
        setTimeout(() => {
          setIsSubmitted(false);
          setFormData({ firstName: '', lastName: '', email: '', phone: '', address: '', role: '', roleOther: '', description: '' });
          onClose();
        }, 2000);
      } else if (res.status === 409) {
        setFormErrors({ submit: result.message || 'Duplicate entry' });
      } else if (res.status === 400) {
        setFormErrors({ submit: result.error || result.message || 'Validation failed' });
      } else {
        setFormErrors({ submit: result.error || result.message || 'Failed to submit data' });
      }

    } catch (err: any) {
      setFormErrors({ submit: `Network error: ${err?.message || String(err)}` });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="w-full max-w-2xl bg-cinematic-charcoal border border-cinematic-goldMuted/30 rounded-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="p-6 border-b border-cinematic-goldMuted/20 flex justify-between items-center bg-cinematic-black/60">
                <h3 className="text-xl font-bold text-white">Cast Your Role</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                  <X />
                </button>
              </div>

              {/* Content */}
              <div className="overflow-y-auto p-6 bg-gradient-to-b from-cinematic-charcoal to-cinematic-black">
                {isSubmitted ? (
                  <div className="text-center py-16">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h4 className="text-2xl text-white font-bold mb-2">Application Submitted</h4>
                    <p className="text-cinematic-textMuted">Your profile for <span className="text-cinematic-gold">{selectedRole}</span> is under review.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-8">

                    {/* Personal Info */}
                    <section>
                      <h4 className="text-sm font-bold text-white mb-4">PERSONAL INFORMATION</h4>
                      <div className="grid md:grid-cols-2 gap-5">
                        <InputGroup label="First Name" name="firstName" value={formData.firstName} onChange={handleInputChange} required />
                        <InputGroup label="Last Name" name="lastName" value={formData.lastName} onChange={handleInputChange} required />
                        <InputGroup label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} required />
                        <InputGroup label="Phone Number" name="phone" value={formData.phone} onChange={handleInputChange} required />
                      </div>
                    </section>

                    {/* Professional Info */}
                    <section>
                      <h4 className="text-sm font-bold text-white mb-4">PROFESSIONAL DETAILS</h4>

                      <select
                        className="w-full mb-4 bg-cinematic-black border border-cinematic-goldMuted/20 rounded-lg px-4 py-3 text-white"
                        value={formData.role}
                        name="role"
                        onChange={(e) => { handleInputChange(e); setSelectedRole(e.target.value); }}
                        required
                      >
                        <option value="" disabled>Select Role</option>
                        {roles.map(role => (
                          <option key={role}>{role}</option>
                        ))}
                      </select>

                      {formData.role === 'Other' && (
                        <input
                          name="roleOther"
                          value={formData.roleOther}
                          onChange={handleInputChange}
                          placeholder="Please specify your role"
                          className="w-full mb-4 bg-cinematic-black border border-cinematic-goldMuted/20 rounded-lg px-4 py-3 text-white"
                        />
                      )}

                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        className="w-full bg-cinematic-black border border-cinematic-goldMuted/20 rounded-lg px-4 py-3 text-white min-h-[100px]"
                        placeholder="Tell us about yourself"
                      />

                      <div className="mt-4">
                        <label className="text-xs text-cinematic-textMuted">Address</label>
                        <input
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className="w-full mt-2 bg-cinematic-black border border-cinematic-goldMuted/20 rounded-lg px-4 py-3 text-white"
                          placeholder="Street, City, State"
                        />
                      </div>

                    </section>

                    {formErrors.submit && (
                      <div className="p-3 bg-red-600/10 border border-red-600/20 rounded-md text-red-400 text-sm">{formErrors.submit}</div>
                    )}

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      className="w-full"
                      variant="primary"
                      size="lg"
                      disabled={isLoading}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </Button>

                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

const InputGroup = ({ label, type = "text", required = false, name, value, onChange }: any) => (
  <div>
    <label className="text-xs text-cinematic-textMuted">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full bg-cinematic-black border border-cinematic-goldMuted/20 rounded-lg px-4 py-3 text-white"
    />
  </div>
);

export default TalentFormModal;