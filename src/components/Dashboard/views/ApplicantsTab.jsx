import React, { useEffect, useMemo, useState } from 'react';
import { getApplicants } from '../../../firebase.js';
import './RegistrationsTab.css';
import './ApplicantsTab.css';

const CURRENT_RECRUITMENT_YEAR = '2027';

const CSV_HEADERS = [
    'Name',
    'Email',
    'Phone',
    'Roll Number',
    'Department',
    'Year',
    'Why Join AeroNITK',
    'Submitted At',
];

function parseDate(value) {
    if (!value) return null;
    const date = value.toDate ? value.toDate() : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

function formatSubmittedAt(applicant) {
    const date = parseDate(applicant.submittedAt) || parseDate(applicant.createdAt);
    if (!date) return '—';
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function escapeCsvCell(value) {
    let text = String(value ?? '');
    // Prevent spreadsheet formula injection from user-entered fields.
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
}

function getApplicantRoll(applicant) {
    return applicant.roll || applicant.rollNo || '';
}

function getApplicantDepartment(applicant) {
    return applicant.department || applicant.branch || '';
}

function getRecruitmentCycle(applicant) {
    if (applicant?.recruitmentYear) return String(applicant.recruitmentYear);
    const date = parseDate(applicant?.submittedAt) || parseDate(applicant?.createdAt);
    if (date) return String(date.getFullYear());
    return 'Legacy';
}

function isRecruitmentApplicant(applicant) {
    if (applicant?.source === 'recruitment') return true;
    return typeof applicant?.whyJoin === 'string' && applicant.whyJoin.trim().length > 0;
}

function downloadApplicantsCsv(applicants, cycleLabel) {
    if (!applicants.length) return;

    const csvRows = [
        CSV_HEADERS.map(escapeCsvCell).join(','),
        ...applicants.map((applicant) => [
            applicant.name || '',
            applicant.email || '',
            applicant.phone || '',
            getApplicantRoll(applicant),
            getApplicantDepartment(applicant),
            applicant.year || '',
            applicant.whyJoin || '',
            formatSubmittedAt(applicant) === '—' ? '' : formatSubmittedAt(applicant),
        ].map(escapeCsvCell).join(',')),
    ];

    const blob = new Blob([`\uFEFF${csvRows.join('\r\n')}`], {
        type: 'text/csv;charset=utf-8;',
    });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const safeCycle = String(cycleLabel || 'all')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    anchor.href = downloadUrl;
    anchor.download = `aeronitk-recruitment-applicants-${safeCycle || 'all'}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(downloadUrl);
}

function ApplicantsTab() {
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedCycle, setSelectedCycle] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [yearFilter, setYearFilter] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('');

    useEffect(() => {
        let cancelled = false;

        const fetchData = async () => {
            setLoading(true);
            setError('');
            const result = await getApplicants();
            if (cancelled) return;

            if (result.success) {
                setApplicants(result.data.filter(isRecruitmentApplicant));
            } else {
                setError('Could not load recruitment applicants. Please try again.');
            }
            setLoading(false);
        };

        fetchData();

        return () => {
            cancelled = true;
        };
    }, []);

    const cycleGroups = useMemo(() => {
        const counts = new Map();
        counts.set(CURRENT_RECRUITMENT_YEAR, 0);

        applicants.forEach((applicant) => {
            const cycle = getRecruitmentCycle(applicant);
            counts.set(cycle, (counts.get(cycle) || 0) + 1);
        });

        return [...counts.entries()]
            .map(([cycle, count]) => ({
                cycle,
                count,
                isCurrent: cycle === CURRENT_RECRUITMENT_YEAR,
            }))
            .sort((a, b) => {
                if (a.isCurrent) return -1;
                if (b.isCurrent) return 1;
                const aNum = Number(a.cycle);
                const bNum = Number(b.cycle);
                if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return bNum - aNum;
                if (!Number.isNaN(aNum)) return -1;
                if (!Number.isNaN(bNum)) return 1;
                return b.cycle.localeCompare(a.cycle);
            });
    }, [applicants]);

    const cycleApplicants = useMemo(() => {
        if (!selectedCycle) return [];
        return applicants.filter((applicant) => getRecruitmentCycle(applicant) === selectedCycle);
    }, [applicants, selectedCycle]);

    const yearOptions = useMemo(
        () => [...new Set(cycleApplicants.map((a) => a.year).filter(Boolean))].sort(),
        [cycleApplicants]
    );

    const departmentOptions = useMemo(
        () => [...new Set(cycleApplicants.map((a) => getApplicantDepartment(a)).filter(Boolean))].sort(),
        [cycleApplicants]
    );

    const filteredApplicants = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return cycleApplicants.filter((applicant) => {
            if (yearFilter && applicant.year !== yearFilter) return false;
            if (departmentFilter && getApplicantDepartment(applicant) !== departmentFilter) return false;

            if (query) {
                const name = (applicant.name || '').toLowerCase();
                const email = (applicant.email || '').toLowerCase();
                const roll = getApplicantRoll(applicant).toLowerCase();
                return name.includes(query) || email.includes(query) || roll.includes(query);
            }

            return true;
        });
    }, [cycleApplicants, searchQuery, yearFilter, departmentFilter]);

    const hasActiveFilters = Boolean(searchQuery.trim() || yearFilter || departmentFilter);

    const handleSelectCycle = (cycle) => {
        setSearchQuery('');
        setYearFilter('');
        setDepartmentFilter('');
        setSelectedCycle(cycle);
    };

    const handleBackToCycles = () => {
        setSelectedCycle(null);
        setSearchQuery('');
        setYearFilter('');
        setDepartmentFilter('');
    };

    if (!selectedCycle) {
        return (
            <div className="admin-dashboard-section">
                <div className="admin-dashboard-registration-heading">
                    <div>
                        <p className="admin-dashboard-registration-kicker">Recruitment Manager</p>
                        <h3 className="admin-dashboard-section-title">Select Recruitment Batch</h3>
                        <p className="admin-dashboard-registration-subtitle">
                            Choose a recruitment year to view only those applicants and export them to CSV.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-dashboard-reg-loading">Loading recruitment batches...</div>
                ) : error ? (
                    <div className="admin-dashboard-reg-empty">{error}</div>
                ) : (
                    <div className="admin-dashboard-registration-events">
                        {cycleGroups.map(({ cycle, count, isCurrent }) => (
                            <button
                                type="button"
                                className="admin-dashboard-registration-event-card"
                                key={cycle}
                                onClick={() => handleSelectCycle(cycle)}
                            >
                                <span
                                    className="admin-dashboard-registration-event-image"
                                    aria-hidden="true"
                                >
                                    {cycle.slice(-2)}
                                </span>
                                <span className="admin-dashboard-registration-event-copy">
                                    <span className={`admin-dashboard-registration-status ${isCurrent ? 'status-open' : 'status-closed'}`}>
                                        {isCurrent ? 'Current Year' : 'Archive'}
                                    </span>
                                    <strong>Recruitment {cycle}</strong>
                                    <small>
                                        {isCurrent ? 'Active /recruitment form submissions' : `Past submissions (${cycle})`}
                                    </small>
                                </span>
                                <span className="admin-dashboard-registration-event-count">
                                    <strong>{count}</strong>
                                    <small>applicants</small>
                                </span>
                                <span className="admin-dashboard-registration-event-arrow" aria-hidden="true">›</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="admin-dashboard-section">
            <div className="admin-dashboard-registration-detail-header">
                <div>
                    <button
                        type="button"
                        className="admin-dashboard-registration-back"
                        onClick={handleBackToCycles}
                    >
                        ← All recruitment batches
                    </button>
                    <p className="admin-dashboard-registration-kicker">Recruitment Manager</p>
                    <h3>Recruitment Applicants — {selectedCycle}</h3>
                    <div className="admin-dashboard-registration-detail-meta">
                        <span>
                            {hasActiveFilters
                                ? `${filteredApplicants.length} of ${cycleApplicants.length} applicants`
                                : `${cycleApplicants.length} applicant${cycleApplicants.length === 1 ? '' : 's'}`}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    className="admin-dashboard-export-btn"
                    onClick={() => downloadApplicantsCsv(filteredApplicants, selectedCycle)}
                    disabled={loading || filteredApplicants.length === 0}
                >
                    Export CSV
                </button>
            </div>

            {cycleApplicants.length > 0 && (
                <div className="admin-dashboard-applicants-controls">
                    <input
                        type="search"
                        className="admin-dashboard-applicants-search"
                        placeholder="Search by name, email, or roll number..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search applicants"
                    />

                    <select
                        className="admin-dashboard-applicants-select"
                        value={yearFilter}
                        onChange={(e) => setYearFilter(e.target.value)}
                        aria-label="Filter by year of study"
                    >
                        <option value="">All Years</option>
                        {yearOptions.map((year) => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>

                    <select
                        className="admin-dashboard-applicants-select"
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                        aria-label="Filter by department"
                    >
                        <option value="">All Departments</option>
                        {departmentOptions.map((department) => (
                            <option key={department} value={department}>{department}</option>
                        ))}
                    </select>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            className="admin-dashboard-applicants-clear"
                            onClick={() => {
                                setSearchQuery('');
                                setYearFilter('');
                                setDepartmentFilter('');
                            }}
                        >
                            Clear
                        </button>
                    )}
                </div>
            )}

            {cycleApplicants.length === 0 ? (
                <div className="admin-dashboard-reg-empty">
                    No recruitment applicants for {selectedCycle} yet.
                </div>
            ) : filteredApplicants.length === 0 ? (
                <div className="admin-dashboard-reg-empty">
                    No recruitment applicants match your search or filters.
                </div>
            ) : (
                <div className="admin-dashboard-reg-table-wrap admin-dashboard-applicants-table-wrap">
                    <table className="admin-dashboard-reg-table admin-dashboard-applicants-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Roll Number</th>
                                <th>Department</th>
                                <th>Year</th>
                                <th>Why Join AeroNITK</th>
                                <th>Submitted At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredApplicants.map((applicant) => (
                                <tr key={applicant.id}>
                                    <td><strong>{applicant.name || '—'}</strong></td>
                                    <td>{applicant.email || '—'}</td>
                                    <td>{applicant.phone || '—'}</td>
                                    <td className="admin-dashboard-reg-mono">{getApplicantRoll(applicant) || '—'}</td>
                                    <td>{getApplicantDepartment(applicant) || '—'}</td>
                                    <td>{applicant.year || '—'}</td>
                                    <td>
                                        <div
                                            className="admin-dashboard-applicants-why"
                                            title={applicant.whyJoin || ''}
                                        >
                                            {applicant.whyJoin || '—'}
                                        </div>
                                    </td>
                                    <td className="admin-dashboard-reg-time">
                                        {formatSubmittedAt(applicant)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ApplicantsTab;
