-- ZelQ Entertainment editable company, legal, footer, and contact copy.

insert into public.site_settings (key, value)
values
  (
    'company',
    '{"aboutBody":"ZelQ Entertainment is an independent global platform that discovers, presents, and promotes information about entertainment events happening around the world.\n\nThe team researches publicly announced events, verifies available information, and publishes listings so audiences can find concerts, festivals, comedy, and live performances in their countries and cities.\n\nZelQ Entertainment does not automatically organize, own, manage, or officially represent listed events. Ticket purchases redirect to official or verified external providers."}'::jsonb
  ),
  (
    'legal',
    '{"privacyBody":"ZelQ Entertainment collects only the information needed to operate this discovery platform. Newsletter emails, contact messages, search terms, event views, and ticket-link clicks are stored so the team can run the website and review audience activity.\n\nTicket purchases happen on third-party sites. ZelQ Entertainment does not process payments and does not receive card details.\n\nAdministrator accounts are private. Public visitors cannot create listings or access dashboard records.","termsBody":"ZelQ Entertainment publishes independently researched entertainment listings. Event details can change. Always confirm dates, venues, and ticket availability with the official source.\n\nZelQ Entertainment does not automatically organize, own, manage, or officially represent listed events. Get Tickets opens an external provider.\n\nContent on this website may not be copied or republished without permission, except for ordinary sharing of public page links."}'::jsonb
  ),
  (
    'footer',
    '{"blurb":"Independent global discovery for concerts, festivals, and live entertainment. ZelQ Entertainment does not automatically organize listed events."}'::jsonb
  )
on conflict (key) do nothing;

update public.site_settings
set value = value || '{"intro":"Send a message to the ZelQ Entertainment team. Submissions are stored for dashboard review."}'::jsonb,
    updated_at = now()
where key = 'contact'
  and coalesce(value->>'intro', '') = '';

update public.site_settings
set value = value || '{"newsletterTitle":"Stay informed","newsletterDescription":"Subscribe for published event updates and entertainment stories from ZelQ Entertainment."}'::jsonb,
    updated_at = now()
where key = 'homepage'
  and coalesce(value->>'newsletterTitle', '') = '';
