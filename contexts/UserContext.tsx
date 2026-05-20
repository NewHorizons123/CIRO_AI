import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  chatMessages: any[];
  setChatMessages: (msgs: any[]) => void;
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
  const [chatMessages, setChatMessages] = useState<any[]>([]);

  useEffect(() => {
    AsyncStorage.getItem('ciro_user_profile').then(val => {
      if (val) {
        try { setProfile(JSON.parse(val)); } catch {}
      }
    });
  }, []);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => {
      const next = { ...prev, ...updates };
      AsyncStorage.setItem('ciro_user_profile', JSON.stringify(next));
      return next;
    });
  };

  return (
    <UserContext.Provider value={{ profile, updateProfile, chatMessages, setChatMessages }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUserContext must be used within UserProvider');
  return context;
}
