import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface UserProfile {
  name: string;
  age: string;
  bloodType: string;
  medicalConditions: string;
  familyContacts: string;
  contactName: string;
  contactPhone: string;
  contactRelation: string;
  contactName2: string;
  contactPhone2: string;
  contactRelation2: string;
  city: string;
}

interface UserContextType {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const defaultProfile: UserProfile = {
  name: '',
  age: '',
  bloodType: '',
  medicalConditions: '',
  familyContacts: '',
  contactName: '',
  contactPhone: '',
  contactRelation: '',
  contactName2: '',
  contactPhone2: '',
  contactRelation2: '',
  city: '',
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  return (
    <UserContext.Provider value={{ profile, updateProfile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUserContext must be used within UserProvider');
  return context;
}
