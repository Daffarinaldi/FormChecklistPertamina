import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConfirmProvider } from './components/ConfirmDialog';
import { useConfirm } from './context/ConfirmDialogContext';
import LoginPage from './pages/auth/LoginPage';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import FormManagementPage from './pages/admin/FormManagementPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminHistoryPage from './pages/admin/AdminHistoryPage';

// Technician pages
import TechnicianDashboard from './pages/teknisi/TechnicianDashboard';
import AvailableFormsPage from './pages/teknisi/AvailableFormsPage';
import MySubmissionsPage from './pages/teknisi/MySubmissionsPage';
import FillFormPage from './pages/teknisi/FillFormPage';

// Worker pages
import WorkerDashboard from './pages/pekerja/WorkerDashboard';
import PendingApprovalPage from './pages/pekerja/PendingApprovalPage';
import WorkerHistoryPage from './pages/pekerja/WorkerHistoryPage';
import ReviewSubmissionPage from './pages/pekerja/ReviewSubmissionPage';
import ManageTechnicianRolesPage from './pages/pekerja/ManageTechnicianRolesPage';

// Shared Monthly Schedule & Reminder page
import MonthlySchedulePage from './pages/schedule/MonthlySchedulePage';

function MainApp() {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState('');

  // Dynamic parameters for views
  const [fillFormId, setFillFormId] = useState(null);
  const [fillSubmissionId, setFillSubmissionId] = useState(null);
  const [reviewSubmissionId, setReviewSubmissionId] = useState(null);

  // Reset tab when user role changes
  useEffect(() => {
    if (!user) return;
    const role = user.Role || user.role;
    if (role === 'Admin') setActiveTab('admin-dashboard');
    else if (role === 'Teknisi') setActiveTab('tech-dashboard');
    else if (role === 'Pekerja') setActiveTab('worker-dashboard');
  }, [user]);

  if (!user) {
    return <LoginPage />;
  }

  const role = user.Role || user.role;

  // Handlers for technician
  const handleFillNewForm = (formId) => {
    setFillFormId(formId);
    setFillSubmissionId(null);
    setActiveTab('tech-fill-form');
  };

  const handleEditSubmission = async (submissionId) => {
    const confirmed = await confirm({
      title: 'Edit checklist?',
      message: 'Apakah Anda yakin ingin melanjutkan mengedit checklist ini?',
      confirmLabel: 'Ya, edit checklist',
      variant: 'primary',
    });
    if (!confirmed) return;

    setFillFormId(null);
    setFillSubmissionId(submissionId);
    setActiveTab('tech-fill-form');
  };

  // Handler for worker
  const handleReviewSubmission = (subId) => {
    setReviewSubmissionId(subId);
    setActiveTab('worker-review');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 font-sans">
      <Navbar />

      <div className="flex flex-1 items-start">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 min-w-0 p-6 max-w-7xl mx-auto w-full">
          {/* ADMIN VIEWS */}
          {role === 'Admin' && (
            <>
              {activeTab === 'admin-dashboard' && <AdminDashboard onNavigate={setActiveTab} />}
              {activeTab === 'admin-forms' && <FormManagementPage />}
              {activeTab === 'admin-schedules' && <MonthlySchedulePage />}
              {activeTab === 'admin-users' && <UserManagementPage />}
              {activeTab === 'admin-history' && <AdminHistoryPage />}
            </>
          )}

          {/* TEKNISI VIEWS */}
          {role === 'Teknisi' && (
            <>
              {activeTab === 'tech-dashboard' && (
                <TechnicianDashboard onNavigate={setActiveTab} onFillForm={handleFillNewForm} />
              )}
              {activeTab === 'tech-schedules' && (
                <MonthlySchedulePage
                  onFillForm={handleFillNewForm}
                  onEditSubmission={handleEditSubmission}
                />
              )}
              {activeTab === 'tech-available' && <AvailableFormsPage onFillForm={handleFillNewForm} />}
              {activeTab === 'tech-submissions' && (
                <MySubmissionsPage onEditSubmission={handleEditSubmission} />
              )}
              {activeTab === 'tech-fill-form' && (
                <FillFormPage
                  formId={fillFormId}
                  submissionId={fillSubmissionId}
                  onBack={() => setActiveTab('tech-submissions')}
                  onSuccess={() => setActiveTab('tech-submissions')}
                />
              )}
            </>
          )}

          {/* PEKERJA VIEWS */}
          {role === 'Pekerja' && (
            <>
              {activeTab === 'worker-dashboard' && (
                <WorkerDashboard onNavigate={setActiveTab} onReviewSubmission={handleReviewSubmission} />
              )}
              {activeTab === 'worker-pending' && (
                <PendingApprovalPage onReviewSubmission={handleReviewSubmission} />
              )}
              {activeTab === 'worker-schedules' && (
                <MonthlySchedulePage onReviewSubmission={handleReviewSubmission} />
              )}
              {activeTab === 'worker-technicians' && <ManageTechnicianRolesPage />}
              {activeTab === 'worker-history' && <WorkerHistoryPage />}
              {activeTab === 'worker-review' && (
                <ReviewSubmissionPage
                  submissionId={reviewSubmissionId}
                  onBack={() => setActiveTab('worker-pending')}
                  onSuccess={() => setActiveTab('worker-pending')}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ConfirmProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ConfirmProvider>
  );
}
