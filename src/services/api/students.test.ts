import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from './client';
import { listEligibleStudentMemberships } from './students';

vi.mock('./client', () => ({ apiRequest: vi.fn() }));

describe('eligible student membership API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('trims search input and requests a bounded result set', async () => {
    vi.mocked(apiRequest).mockResolvedValue([]);
    await listEligibleStudentMemberships('  ada@example.com  ', 12);
    expect(apiRequest).toHaveBeenCalledWith('/students/eligible-memberships?q=ada%40example.com&limit=12');
  });

  it('caps the requested result count at fifty', async () => {
    vi.mocked(apiRequest).mockResolvedValue([]);
    await listEligibleStudentMemberships('', 500);
    expect(apiRequest).toHaveBeenCalledWith('/students/eligible-memberships?limit=50');
  });
});
