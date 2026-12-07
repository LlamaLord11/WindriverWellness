export interface DonationFund {
  id: string;
  name: string;
  description: string;
  raised: number;
  goal: number;
}

export const donationFunds = {
  crisisLine: {
    id: 'crisis-line',
    name: 'Overnight Crisis Line',
    description: 'Keeps someone on the other end of the line from 6 p.m. to 6 a.m.',
    raised: 17938,
    goal: 30000,
  },
  frontDesk: {
    id: 'front-desk',
    name: 'Front Desk Coverage',
    description: 'Keeps a welcoming face at our door during office hours.',
    raised: 4200,
    goal: 9000,
  },
  communityOutreach: {
    id: 'community-outreach',
    name: 'Community Outreach',
    description: 'Supports monthly community events and school visits every semester.',
    raised: 7500,
    goal: 12000,
  },
} satisfies Record<string, DonationFund>;

export const donationFundList: DonationFund[] = Object.values(donationFunds);

export const getFundPercent = (fund: DonationFund) =>
  Math.min(100, Math.round((fund.raised / fund.goal) * 100));