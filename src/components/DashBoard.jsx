import React, { useState, useCallback } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Footer from './footer.jsx';

// Hooks
import { useEvents } from './Dashboard/hooks/useEvents.js';
import { useRegistrations } from './Dashboard/hooks/useRegistrations.js';
import { useScrollAndKeyboard } from './Dashboard/hooks/useScrollAndKeyboard.js';

// Layout components
import Topbar from './Dashboard/components/Topbar.jsx';
import Sidebar from './Dashboard/components/Sidebar.jsx';
import HeroSection from './Dashboard/components/HeroSection.jsx';
import EventFormModal from './Dashboard/components/EventFormModal.jsx';
import GalleryEditorModal from './Dashboard/components/GalleryEditorModal.jsx';

// Tab views
import HomeTab from './Dashboard/views/HomeTab.jsx';
import EventsTab from './Dashboard/views/EventsTab.jsx';
import RegistrationsTab from './Dashboard/views/RegistrationsTab.jsx';
import ApplicantsTab from './Dashboard/views/ApplicantsTab.jsx';
import GalleryTab from './Dashboard/views/GalleryTab.jsx';
import GalleryFolderPage from './Dashboard/views/GalleryFolderPage.jsx';
import TeamsTab from './Dashboard/views/TeamsTab.jsx';
import TemplatesTab from './Dashboard/views/TemplatesTab.jsx';
import AlumniTab from './Dashboard/views/AlumniTab.jsx';
import AlumniFolderPage from './Dashboard/views/AlumniFolderPage.jsx';

import { useGallery } from './Dashboard/hooks/useGallery.js';
import { useAlumni } from './Dashboard/hooks/useAlumni.js';

// Firebase auth and template mapping import
import { auth, setEventTemplateMapping } from '../firebase';

import './DashBoard.css';

function SectionPlaceholder({ title, description }) {
    return (
        <div className="admin-dashboard-section admin-dashboard-placeholder">
            <h3 className="admin-dashboard-section-title">{title}</h3>
            <div className="admin-dashboard-reg-empty">{description}</div>
        </div>
    );
}

function AdminDashboard() {
    const location = useLocation();
    const navigate = useNavigate();
    const activeTab = location.pathname.split('/')[2] || 'home';

    // Modal & Form States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEventId, setEditingEventId] = useState(null);
    const [form, setForm] = useState({
        title: '',
        description: '',
        currentParticipants: 0,
        maxCapacity: '',
        registrationKey: 'none',
        startDate: '',
        status: 'soon'
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // Custom hooks
    const {
        events,
        eventsLoading,
    } = useEvents();

    // Pass `events` through so registration counts/recent-list are derived
    // from whatever registrationKeys exist in Sanity right now, instead of
    // a hardcoded pair of event names.
    const { regCounts, regLoading } = useRegistrations(events);

    const {
        folders,
        activeFolderId,
        editingFolderId,
        folderForm,
        isFolderEditorOpen,
        openNewFolderForm,
        openEditFolderForm,
        closeFolderForm,
        handleFolderFormChange,
        handleSaveFolder,
        handleDeleteFolder,
        handleSelectFolder,
        handleUploadImages,
        handleDeleteImage,
    } = useGallery();

    const {
        batches: alumniBatches,
        alumniData,
        handleAddBatch: handleAddAlumniBatch,
        handleEditBatch: handleEditAlumniBatch,
        handleDeleteBatch: handleDeleteAlumniBatch,
        handleAddMember: handleAddAlumniMember,
        handleEditMember: handleEditAlumniMember,
        handleDeleteMember: handleDeleteAlumniMember
    } = useAlumni();

    // Open modal to add a new event
    const handleOpenAdd = () => {
        setEditingEventId(null);
        setForm({
            title: '',
            description: '',
            currentParticipants: 0,
            maxCapacity: '',
            registrationKey: 'none',
            registrationTemplate: 'standard',
            startDate: '',
            status: 'soon'
        });
        setImageFile(null);
        setImagePreview(null);
        setIsModalOpen(true);
    };

    // Open modal to edit an existing event
    const handleOpenEdit = (event) => {
        setEditingEventId(event._id);
        const resolvedTemplate = event.registrationTemplate || (
            event.registrationKey === 'wrightFlight'
                ? 'wrightFlight'
                : event.registrationKey?.toLowerCase().includes('drone')
                    ? 'droneCompetition'
                    : event.registrationKey && event.registrationKey !== 'none'
                        ? 'standard'
                        : 'none'
        );
        setForm({
            title: event.title || '',
            description: event.description || '',
            currentParticipants: event.manualParticipantCount || 0,
            maxCapacity: event.maxCapacity || '',
            registrationKey: event.registrationKey || 'none',
            registrationTemplate: resolvedTemplate,
            startDate: event.startDate ? event.startDate.substring(0, 16) : '',
            status: event.status || 'soon',
            statusTone: event.status || 'soon'
        });
        setImageFile(null);
        setImagePreview(event.imageUrl || null);
        setIsModalOpen(true);
    };

    // Handle image file selection
    const handleImageChange = (file) => {
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // Submit form to your backend server in the background
    const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
        // 1. Strict Auth Check: Prevent execution if user is not loaded/logged in
        if (!auth || !auth.currentUser) {
            alert('Authentication loading or you are not logged in. Please try again.');
            return; 
        }

        // 2. Force a token refresh (pass true) to guarantee it hasn't expired
        const token = await auth.currentUser.getIdToken(true);

        const formData = new FormData();
        if (editingEventId) {
            formData.append('eventId', editingEventId);
        }
        formData.append('title', form.title);
        formData.append('description', form.description);
        formData.append('registrationKey', form.registrationKey);
        if (form.registrationTemplate) {
            formData.append('registrationTemplate', form.registrationTemplate);
        }
        formData.append('manualParticipantCount', form.currentParticipants);
        if (form.maxCapacity) formData.append('maxCapacity', form.maxCapacity);
        formData.append('status', form.status);
        if (form.startDate) formData.append('startDate', form.startDate);
        if (imageFile) {
            formData.append('image', imageFile);
        }

        // Save event template mapping in Firestore so dynamic forms immediately know their template
        if (form.registrationKey && form.registrationKey !== 'none') {
            await setEventTemplateMapping(form.registrationKey, {
                templateId: form.registrationTemplate || 'standard',
                eventTitle: form.title,
                eventId: editingEventId || null
            });
        }

        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

        // 3. Request configuration
        const response = await fetch(`${backendUrl}/api/save-event`, {
            method: 'POST',
            headers: {
                // Since we guarantee a token exists above, we can set this directly
                'Authorization': `Bearer ${token}` 
            },
            body: formData
        });

        const result = await response.json();
        
        // 4. Handle backend errors gracefully
        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Failed to save event');
        }

        alert('Event saved successfully in the background!');
        setIsModalOpen(false);
        window.location.reload();
        
    } catch (error) {
        console.error('Error saving event:', error);
        alert(error.message || 'Error saving event');
    }
};
    // Delete an event after confirmation
const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Delete this event? This cannot be undone.')) return;

    try {
        let token = '';
        if (auth && auth.currentUser) {
            token = await auth.currentUser.getIdToken();
        }

        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

        const response = await fetch(`${backendUrl}/api/events/${eventId}`, {
            method: 'DELETE',
            headers: {
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            }
        });

        const result = await response.json();
        if (!result.success) {
            throw new Error(result.error || 'Failed to delete event');
        }

        window.location.reload();
    } catch (error) {
        console.error('Error deleting event:', error);
        alert(error.message || 'Error deleting event');
    }
};

    const onEscape = useCallback(() => {
        closeFolderForm();
    }, [closeFolderForm]);

    const { isTopbarHidden } = useScrollAndKeyboard({ onEscape });

    const handleTabChange = useCallback((tab) => {
        navigate(`/dashboard/${tab}`);
    }, [navigate]);

    const handleOpenFolder = useCallback((targetFolderId) => {
        handleSelectFolder(targetFolderId);
        navigate(`/dashboard/gallery/${targetFolderId}`);
    }, [handleSelectFolder, navigate]);

    const handleBackToGallery = useCallback(() => {
        navigate('/dashboard/gallery');
    }, [navigate]);

    return (
        <main className="admin-dashboard-page">
            <Topbar isHidden={isTopbarHidden} />

            <div className="admin-dashboard-shell">
                <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />

                <section className="admin-dashboard-content">
                    <HeroSection />

                     {activeTab === 'home' && (
                <HomeTab
                    events={events}
                    eventsLoading={eventsLoading}
                    regCounts={regCounts}
                    regLoading={regLoading}
                    onAddEvent={handleOpenAdd}
                    alumniBatches={alumniBatches}
                    alumniData={alumniData}
                    onAddAlumniMember={handleAddAlumniMember}
                />
            )}

                    {activeTab === 'events' && (
                        <EventsTab
                            events={events}
                            eventsLoading={eventsLoading}
                            regCounts={regCounts}
                            onAddEvent={handleOpenAdd}
                            onManageEvent={handleOpenEdit}
                            onDeleteEvent={handleDeleteEvent}
                        />
                    )}

                    {activeTab === 'templates' && (
                        <TemplatesTab
                            onSelectTemplateForEvent={(template) => {
                                handleOpenAdd();
                                setForm((prev) => ({
                                    ...prev,
                                    registrationTemplate: template.id
                                }));
                            }}
                        />
                    )}

                    {activeTab === 'registrations' && (
                        <RegistrationsTab
                            events={events}
                            eventsLoading={eventsLoading}
                            regCounts={regCounts}
                            regLoading={regLoading}
                        />
                    )}
                    {activeTab === 'applicants' && (
                        <ApplicantsTab />
                    )}
                    {activeTab === 'teams' && (
                        <TeamsTab />
                    )}

                    {activeTab === 'alumni' && !location.pathname.includes('/alumni/') && (
                        <AlumniTab
                            batches={alumniBatches}
                            alumniData={alumniData}
                            onAddBatch={handleAddAlumniBatch}
                            onOpenBatch={(batchId) => navigate(`/dashboard/alumni/${batchId}`)}
                            onEditBatch={handleEditAlumniBatch}
                            onDeleteBatch={handleDeleteAlumniBatch}
                        />
                    )}

                    {activeTab === 'gallery' && !location.pathname.includes('/gallery/') && (
                        <GalleryTab
                            folders={folders}
                            activeFolderId={activeFolderId}
                            editingFolderId={editingFolderId}
                            folderForm={folderForm}
                            onAddFolder={openNewFolderForm}
                            onOpenFolder={handleOpenFolder}
                            onEditFolder={openEditFolderForm}
                        />
                    )}

                    <Routes>
                        <Route
                            path="gallery/:folderId"
                            element={(
                                <GalleryFolderPage
                                    folders={folders}
                                    onBack={handleBackToGallery}
                                    onEditFolder={openEditFolderForm}
                                    onDeleteFolder={handleDeleteFolder}
                                    onUploadImages={handleUploadImages}
                                    onDeleteImage={handleDeleteImage}
                                />
                            )}
                        />
                        <Route
                            path="alumni/:batchId"
                            element={(
                                <AlumniFolderPage
                                    batches={alumniBatches}
                                    alumniData={alumniData}
                                    onBack={() => navigate('/dashboard/alumni')}
                                    onEditBatch={handleEditAlumniBatch}
                                    onDeleteBatch={handleDeleteAlumniBatch}
                                    onAddAlumni={handleAddAlumniMember}
                                    onEditAlumni={handleEditAlumniMember}
                                    onDeleteAlumni={handleDeleteAlumniMember}
                                />
                            )}
                        />
                    </Routes>

                    {activeTab === 'participants' && (
                        <SectionPlaceholder
                            title="Participants"
                            description="This section is reserved for future participant management tools."
                        />
                    )}

                    {activeTab === 'settings' && (
                        <SectionPlaceholder
                            title="Settings"
                            description="This section is reserved for future dashboard settings."
                        />
                    )}
                </section>
            </div>

            {/* Modals */}
            <>
                <EventFormModal
                    isOpen={isModalOpen}
                    editingEventId={editingEventId}
                    form={form}
                    image={imagePreview}
                    onFormChange={setForm}
                    onImageChange={handleImageChange}
                    onSubmit={handleFormSubmit}
                    onClose={() => setIsModalOpen(false)}
                    onNavigateToTemplates={() => {
                        setIsModalOpen(false);
                        navigate('/dashboard/templates');
                    }}
                />
                <GalleryEditorModal
                    isOpen={isFolderEditorOpen}
                    editingFolderId={editingFolderId}
                    folderForm={folderForm}
                    onFolderFormChange={handleFolderFormChange}
                    onSubmit={handleSaveFolder}
                    onClose={closeFolderForm}
                />
            </>

            <Footer />
        </main>
    );
}

export default AdminDashboard;
