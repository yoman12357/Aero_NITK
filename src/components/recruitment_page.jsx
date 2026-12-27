import React from 'react';
import RecruitmentPage from '../pages/RecruitmentPage.jsx';

// App.jsx renders the global Header above <Routes>, so skip the page-level Navbar here.
const RecruitmentRoute = () => <RecruitmentPage includeNavbar={false} />;

export default RecruitmentRoute;
