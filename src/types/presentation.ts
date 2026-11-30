export interface PresentationConfig {
  id: 'config';
  isActive: boolean;
  eyebrow: string;
  courseTitle: string;
  bannerHeadline: string;
  description: string;
  dateLabel: string;
  formatLabel: string;
  locationName: string;
  locationAddress: string;
  investmentLabel: string;
  ctaLabel: string;
  updatedAt: string;
}

export interface PresentationRegistration {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  eventDateLabel: string;
  createdAt: string;
}

export interface RegistrationSubmitResult {
  registration: PresentationRegistration;
  syncedToCloud: boolean;
}
