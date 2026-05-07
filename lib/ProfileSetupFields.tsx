import React from 'react'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { COUNTRIES } from "@/countries"
import { ZIMBABWE_INSTITUTIONS } from "@/institutions"
import { Label } from "@/components/ui/label"

interface ProfileSetupFieldsProps {
  formData: any;
  setFormData: (data: any) => void;
  validateField: (name: string, value: any) => void;
  getFieldError: (name: string) => string | null;
}

export const ProfileSetupFields: React.FC<ProfileSetupFieldsProps> = ({
  formData,
  setFormData,
  validateField,
  getFieldError
}) => {
  return (
    <div className="space-y-6">
      {/* Country Selection */}
      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Select 
          onValueChange={(value) => {
            setFormData({ ...formData, country: value });
            validateField('country', value);
          }}
          value={formData.country}
        >
          <SelectTrigger id="country" className={getFieldError('country') ? "border-red-500" : ""}>
            <SelectValue placeholder="Select your country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((country) => (
              <SelectItem key={country.value} value={country.value}>
                {country.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {getFieldError('country') && (
          <p className="text-sm text-red-500">{getFieldError('country')}</p>
        )}
      </div>

      {/* Institution Selection (Conditional) */}
      <div className="space-y-2">
        <Label htmlFor="university">University / Institution</Label>
        <Select 
          onValueChange={(value) => {
            setFormData({ ...formData, university: value });
            validateField('university', value);
          }}
          value={formData.university}
          disabled={!formData.country}
        >
          <SelectTrigger id="university" className={getFieldError('university') ? "border-red-500" : ""}>
            <SelectValue placeholder={formData.country === 'ZW' ? "Select Zimbabwean Institution" : "Select Institution"} />
          </SelectTrigger>
          <SelectContent>
            {formData.country === 'ZW' ? (
              ZIMBABWE_INSTITUTIONS.map((inst) => (
                <SelectItem key={inst.value} value={inst.value}>
                  {inst.label}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="other">Other International Institution</SelectItem>
            )}
          </SelectContent>
        </Select>
        {getFieldError('university') && (
          <p className="text-sm text-red-500">{getFieldError('university')}</p>
        )}
      </div>
    </div>
  );
};