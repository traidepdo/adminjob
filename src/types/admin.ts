export interface UsersPageProps {
  searchParams: Promise<{
    search?: string;
    role?: string;
    page?: string;
  }>;
}

export interface CompaniesPageProps {
  searchParams: Promise<{
    search?: string;
    approved?: string;
    page?: string;
  }>;
}

export interface JobsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
}

export interface BlogsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    page?: string;
  }>;
}

export interface PaymentsPageProps {
  searchParams: Promise<{
    status?: string;
    page?: string;
    quotaPage?: string;
  }>;
}
