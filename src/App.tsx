import React, { useState } from 'react';
import { FileCheck, Users, Building2, Shield, Download, ExternalLink, Home, User, FileText, Settings } from 'lucide-react';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import Registration from './components/Registration';
import DocumentUpload from './components/DocumentUpload';
import AuditResults from './components/AuditResults';
import AdminDashboard from './components/AdminDashboard';

export interface Union {
  id: string;
  name: string;
  headOfUnion: string;
  region: string;
  economicCode: string;
  fiscalYear: string;
  contactInfo: string;
  code: string;
  auditStatus: 'pending' | 'required' | 'not_required' | 'completed';
  registrationStatus: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  approvedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  financialData?: {
    annualRevenue: number;
    totalAssets: number;
    memberCount: number;
    governmentSupport: boolean;
  };
}

export interface User {
  id: string;
  phoneNumber: string;
  role: 'union' | 'admin';
  union?: Union;
}

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<'auth' | 'registration' | 'dashboard' | 'upload' | 'results' | 'admin'>('auth');
  const [unions, setUnions] = useState<Union[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);

  const handleLogin = (phoneNumber: string, nationalId: string) => {
    // Check for admin login
    if (nationalId === '0000000000' && phoneNumber === '09000000000') {
      const adminUser: User = {
        id: 'admin',
        phoneNumber: phoneNumber,
        role: 'admin'
      };
      setCurrentUser(adminUser);
      setCurrentPage('admin');
      return;
    }

    // Check if user already exists
    const existingUser = registeredUsers.find(u => u.phoneNumber === phoneNumber);
    
    if (existingUser) {
      setCurrentUser(existingUser);
      
      if (existingUser.union) {
        if (existingUser.union.registrationStatus === 'approved') {
          setCurrentPage('dashboard');
        } else {
          // User will see status in dashboard
          setCurrentPage('dashboard');
        }
      } else {
        // This shouldn't happen, but fallback to registration
        setCurrentPage('registration');
      }
    } else {
      // New user - create and go to registration
      const newUser: User = {
        id: nationalId,
        phoneNumber: phoneNumber,
        role: 'union'
      };
      setRegisteredUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      setCurrentPage('registration');
    }
  };

  const handleRegistration = (unionData: Omit<Union, 'id' | 'auditStatus'>) => {
    const newUnion: Union = {
      ...unionData,
      id: Date.now().toString(),
      contactInfo: currentUser?.phoneNumber || unionData.contactInfo,
      auditStatus: 'pending',
      registrationStatus: 'pending',
      submittedAt: new Date().toISOString()
    };
    
    setUnions(prev => [...prev, newUnion]);
    
    if (currentUser) {
      const updatedUser = { ...currentUser, union: newUnion };
      setCurrentUser(updatedUser);
      setRegisteredUsers(prev => 
        prev.map(u => u.phoneNumber === currentUser.phoneNumber ? updatedUser : u)
      );
      setCurrentPage('dashboard');
    }
  };

  const handleApproveUnion = (unionId: string) => {
    const updatedUnions = unions.map(union => 
      union.id === unionId 
        ? { 
            ...union, 
            registrationStatus: 'approved' as const,
            approvedAt: new Date().toISOString()
          }
        : union
    );
    setUnions(updatedUnions);
    
    // Update user's union data
    const updatedUnion = updatedUnions.find(u => u.id === unionId);
    if (updatedUnion) {
      setRegisteredUsers(prev => 
        prev.map(user => 
          user.union?.id === unionId 
            ? { ...user, union: updatedUnion }
            : user
        )
      );
      
      // Update current user if it's their union
      if (currentUser?.union?.id === unionId) {
        setCurrentUser({ ...currentUser, union: updatedUnion });
      }
    }
  };

  const handleRejectUnion = (unionId: string, reason: string) => {
    const updatedUnions = unions.map(union => 
      union.id === unionId 
        ? { 
            ...union, 
            registrationStatus: 'rejected' as const,
            rejectedAt: new Date().toISOString(),
            rejectionReason: reason
          }
        : union
    );
    setUnions(updatedUnions);
    
    // Update user's union data
    const updatedUnion = updatedUnions.find(u => u.id === unionId);
    if (updatedUnion) {
      setRegisteredUsers(prev => 
        prev.map(user => 
          user.union?.id === unionId 
            ? { ...user, union: updatedUnion }
            : user
        )
      );
      
      // Update current user if it's their union
      if (currentUser?.union?.id === unionId) {
        setCurrentUser({ ...currentUser, union: updatedUnion });
      }
    }
  };

  const handleDocumentUpload = (financialData: Union['financialData']) => {
    if (currentUser?.union && financialData) {
      const updatedUnion = { ...currentUser.union, financialData };
      
      // Determine audit status based on criteria
      const auditRequired = 
        financialData.annualRevenue > 5000000000 || // 5 billion IRR
        financialData.totalAssets > 3000000000 || // 3 billion IRR
        financialData.governmentSupport ||
        financialData.memberCount > 500;
      
      updatedUnion.auditStatus = auditRequired ? 'required' : 'not_required';
      
      setUnions(prev => prev.map(u => u.id === updatedUnion.id ? updatedUnion : u));
      setRegisteredUsers(prev => 
        prev.map(user => 
          user.union?.id === updatedUnion.id 
            ? { ...user, union: updatedUnion }
            : user
        )
      );
      setCurrentUser({ ...currentUser, union: updatedUnion });
      setCurrentPage('results');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('auth');
  };

  if (!currentUser) {
    return <AuthPage onLogin={handleLogin} />;
  }

  const renderNavigation = () => (
    <nav className="bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-reverse space-x-4">
            <Building2 className="h-8 w-8 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">
              {currentUser.role === 'admin' ? 'پنل مدیریت' : 'سامانه اتحادیه صنفی'}
            </h1>
          </div>
          
          {currentUser.role === 'union' && (
            <div className="flex space-x-reverse space-x-4">
              {currentUser.union && (
                <button
                  onClick={() => setCurrentPage('dashboard')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                    currentPage === 'dashboard' 
                      ? 'bg-white/30 backdrop-blur-sm text-blue-700 border border-white/40' 
                      : 'text-gray-700 hover:text-gray-900 hover:bg-white/20 backdrop-blur-sm'
                  }`}
                >
                  <Home className="ml-2 h-4 w-4" />
                  داشبورد
                </button>
              )}
              {currentUser.union?.registrationStatus === 'approved' && (
                <button
                  onClick={() => setCurrentPage('upload')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                    currentPage === 'upload' 
                      ? 'bg-white/30 backdrop-blur-sm text-blue-700 border border-white/40' 
                      : 'text-gray-700 hover:text-gray-900 hover:bg-white/20 backdrop-blur-sm'
                  }`}
                >
                  <FileText className="ml-2 h-4 w-4" />
                  بارگذاری اسناد
                </button>
              )}
              {currentUser.union?.auditStatus !== 'pending' && currentUser.union?.registrationStatus === 'approved' && (
                <button
                  onClick={() => setCurrentPage('results')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                    currentPage === 'results' 
                      ? 'bg-white/30 backdrop-blur-sm text-blue-700 border border-white/40' 
                      : 'text-gray-700 hover:text-gray-900 hover:bg-white/20 backdrop-blur-sm'
                  }`}
                >
                  <FileCheck className="ml-2 h-4 w-4" />
                  نتایج ارزیابی
                </button>
              )}
            </div>
          )}
          
          <button
            onClick={handleLogout}
            className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-white/20 backdrop-blur-sm rounded-md transition-all duration-300"
          >
            <User className="ml-2 h-4 w-4" />
            خروج
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      {/* Animated Background with Floating Shapes */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-blue-100">
        {/* Large floating circles */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-br from-blue-200/30 to-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-32 left-16 w-80 h-80 bg-gradient-to-br from-blue-300/25 to-blue-500/15 rounded-full blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-br from-blue-100/40 to-blue-300/20 rounded-full blur-xl animate-pulse delay-2000"></div>
        
        {/* Medium floating circles */}
        <div className="absolute top-1/4 left-20 w-32 h-32 bg-gradient-to-br from-blue-200/40 to-blue-400/25 rounded-full blur-lg animate-bounce"></div>
        <div className="absolute bottom-1/4 right-32 w-24 h-24 bg-gradient-to-br from-blue-300/35 to-blue-500/20 rounded-full blur-md animate-bounce delay-500"></div>
        <div className="absolute top-3/4 left-1/2 w-20 h-20 bg-gradient-to-br from-blue-100/50 to-blue-300/30 rounded-full blur-sm animate-bounce delay-1000"></div>
        
        {/* Small floating circles */}
        <div className="absolute top-16 left-1/4 w-12 h-12 bg-gradient-to-br from-blue-400/40 to-blue-600/25 rounded-full animate-float"></div>
        <div className="absolute bottom-20 right-1/4 w-8 h-8 bg-gradient-to-br from-blue-300/50 to-blue-500/30 rounded-full animate-float delay-700"></div>
        <div className="absolute top-1/3 right-16 w-6 h-6 bg-gradient-to-br from-blue-200/60 to-blue-400/40 rounded-full animate-float delay-1400"></div>
        
        {/* Glassmorphism overlay shapes */}
        <div className="absolute top-40 right-40 w-72 h-72 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full shadow-xl"></div>
        <div className="absolute bottom-40 left-40 w-56 h-56 bg-blue-100/15 backdrop-blur-sm border border-blue-200/30 rounded-full shadow-lg"></div>
      </div>

      {renderNavigation()}
      
      <main className="relative z-10 max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {currentPage === 'registration' && (
          <Registration onSubmit={handleRegistration} />
        )}
        
        {currentPage === 'dashboard' && currentUser.union && (
          <Dashboard 
            union={currentUser.union} 
            onNavigateToUpload={() => setCurrentPage('upload')}
            onNavigateToResults={() => setCurrentPage('results')}
          />
        )}
        
        {currentPage === 'upload' && (
          <DocumentUpload onUpload={handleDocumentUpload} />
        )}
        
        {currentPage === 'results' && currentUser.union && currentUser.union.registrationStatus === 'approved' && (
          <AuditResults union={currentUser.union} />
        )}
        
        {currentPage === 'admin' && currentUser.role === 'admin' && (
          <AdminDashboard 
            unions={unions} 
            onApproveUnion={handleApproveUnion}
            onRejectUnion={handleRejectUnion}
          />
        )}
      </main>
      
      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default App;