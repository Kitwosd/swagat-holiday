import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { useData } from '../../../context/DataContext';

const emptyItem = {
  menuKey: 'company',
  label: '',
  labelNp: '',
  description: '',
  descriptionNp: '',
  href: '/',
  sortOrder: 0,
  isActive: true,
};

export default function CompanyMenuTab() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyItem);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const {
    setCompanyMenu,
    siteContent,
    updateSiteContentLocally,
    reloadData,
  } = useData();

  const [companyInfo, setCompanyInfo] = useState({});
  const [savingCompany, setSavingCompany] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);

  // Refresh company dropdown links
  const refresh = async () => {
    const result = await api.getAdminCompanyMenu();

    setItems(result.data || []);

    setCompanyMenu(
      (result.data || []).filter((item) => item.isActive)
    );
  };

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setCompanyInfo(siteContent?.company_info || {});
  }, [siteContent?.company_info]);

  useEffect(() => {
    setWhatsapp(siteContent?.contact_info?.whatsapp || '');
  }, [siteContent?.contact_info?.whatsapp]);

  // Update company information
  const updateCompany = (key, value) => {
    setCompanyInfo((current) => ({
      ...current,
      [key]: value,
    }));
  };

  // Update individual Why Travel With Us fields
  const updatePillar = (index, key, value) => {
    updateCompany(
      'pillars',
      (companyInfo.pillars || []).map((pillar, i) =>
        i === index
          ? { ...pillar, [key]: value }
          : pillar
      )
    );
  };

  // Save company information
  const saveCompany = async (event) => {
    event.preventDefault();
    setSavingCompany(true);
    setError('');

    const payload = {
      ...companyInfo,
      pillars: companyInfo.pillars || [],
      accreditations: String(
        companyInfo.accreditationsText || ''
      )
        .split('\n')
        .filter(Boolean),
    };

    delete payload.pillarsText;
    delete payload.accreditationsText;
    delete payload.accreditationsNpText;

    try {
      const result = await api.updateContent(
        'company_info',
        payload
      );

      if (result instanceof Error) throw result;

      updateSiteContentLocally('company_info', payload);
      await reloadData();
    } catch (e) {
      setError(
        e.message || 'Could not save Company content.'
      );
    } finally {
      setSavingCompany(false);
    }
  };

  // Save WhatsApp number
  const saveWhatsapp = async (event) => {
    event.preventDefault();
    setSavingWhatsapp(true);
    setError('');

    const contact = {
      ...(siteContent?.contact_info || {}),
      whatsapp,
    };

    try {
      const result = await api.updateContent(
        'contact_info',
        contact
      );

      if (result instanceof Error) throw result;

      updateSiteContentLocally('contact_info', contact);
      await reloadData();
    } catch (e) {
      setError(
        e.message || 'Could not save the WhatsApp number.'
      );
    } finally {
      setSavingWhatsapp(false);
    }
  };

  // Shared normal-weight input styling
  const normalInputClass =
    'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal! text-slate-900';

  // About website input fields
  const textField = (key, label, multiline = false) => (
    <label
      key={key}
      className="block text-xs !font-normal text-slate-600"
    >
      {label}

      {multiline ? (
        <textarea
          rows={3}
          value={companyInfo[key] || ''}
          onChange={(e) =>
            updateCompany(key, e.target.value)
          }
          style={{ fontWeight: 400 }}
          className={normalInputClass}
        />
      ) : (
        <input
          type="text"
          value={companyInfo[key] || ''}
          onChange={(e) =>
            updateCompany(key, e.target.value)
          }
          style={{ fontWeight: 400 }}
          className={normalInputClass}
        />
      )}
    </label>
  );

  // Save company dropdown link
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      await api.saveCompanyMenuItem(form);
      setForm({ ...emptyItem });
      await refresh();
    } catch (e) {
      setError(e.message || 'Could not save menu link.');
    } finally {
      setBusy(false);
    }
  };

  // Delete company dropdown link
  const remove = async (id) => {
    try {
      await api.deleteCompanyMenuItem(id);
      await refresh();
    } catch (e) {
      setError(e.message || 'Could not delete menu link.');
    }
  };

  // Dropdown link input fields
  const field = (key, label, placeholder = '') => (
    <label className="block text-xs !font-normal text-slate-600">
      {label}

      <input
        value={form[key]}
        onChange={(e) =>
          setForm({
            ...form,
            [key]: e.target.value,
          })
        }
        placeholder={placeholder}
        className={normalInputClass}
      />
    </label>
  );

  return (
    <section className="w-full max-w-none space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl !font-bold text-slate-900">
          Company
        </h1>

        <p className="mt-1 text-sm !font-normal text-slate-500">
          Manage the public About page content and every
          Company dropdown link.
        </p>
      </div>

      {/* Error message */}
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm !font-normal text-red-700">
          {error}
        </p>
      )}

      {/* WhatsApp management */}
      <form
        onSubmit={saveWhatsapp}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-end"
      >
        <label className="block flex-1 text-xs !font-normal text-slate-600">
          Public WhatsApp number

          <input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+977 985 123 4567"
            style={{ fontWeight: 400 }}
            className={normalInputClass}
          />

          <span className="mt-1 block !font-normal text-slate-500">
            Used by the site header, footer, contact buttons,
            FAQ, and floating WhatsApp button.
          </span>
        </label>

        <button
          disabled={savingWhatsapp}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm !font-normal text-white disabled:opacity-50"
        >
          {savingWhatsapp ? 'Saving…' : 'Save WhatsApp'}
        </button>
      </form>

      {/* About website content */}
      <form
        onSubmit={saveCompany}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div>
          <h2 className="!font-bold text-slate-900">
            About this website
          </h2>

          <p className="text-xs !font-normal text-slate-500">
            English content shown on the public About page.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">

          {textField('heroBadge', 'Hero badge')}

          {textField('heroTitle', 'Hero title')}

          {textField('heroTitleAccent', 'Highlighted title')}

          {textField('heroDescription', 'Hero description', true)}

          {textField('heroImage', 'Hero background image URL')}

          {textField('storyBadge', 'Story label')}

          {textField('storyTitle', 'Story title')}

          {textField('storyParagraph1', 'Story paragraph 1', true)}

          {textField('storyParagraph2', 'Story paragraph 2', true)}

          {textField('stat1Value', 'First statistic value')}

          {textField('stat1Label', 'First statistic label')}

          {textField('stat2Value', 'Second statistic value')}

          {textField('stat2Label', 'Second statistic label')}

          {textField('image1', 'Story image 1 URL')}

          {textField('image2', 'Story image 2 URL')}

          {textField('pillarsTitle', 'Why travel with us heading')}

          {textField('accreditationTitle', 'Accreditations title')}

          {textField(
            'accreditationDescription',
            'Accreditations description',
            true
          )}

          {/* Why Travel With Us */}
          <div className="sm:col-span-2 space-y-3">

            <div className="flex items-center justify-between">
              <h3 className="text-sm !font-bold text-slate-800">
                Why travel with us
              </h3>

              <button
                type="button"
                onClick={() =>
                  updateCompany('pillars', [
                    ...(companyInfo.pillars || []),
                    { title: '', desc: '' },
                  ])
                }
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs !font-normal text-slate-700"
              >
                Add reason
              </button>
            </div>

            {(companyInfo.pillars || []).map(
              (pillar, index) => (
                <div
                  key={index}
                  className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_2fr_auto]"
                >
                  <input
                    aria-label={`Reason ${index + 1} title`}
                    value={pillar.title || ''}
                    onChange={(e) =>
                      updatePillar(
                        index,
                        'title',
                        e.target.value
                      )
                    }
                    placeholder="Reason title"
                    style={{ fontWeight: 400 }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal! text-slate-900"
                  />

                  <textarea
                    aria-label={`Reason ${index + 1} description`}
                    value={pillar.desc || ''}
                    onChange={(e) =>
                      updatePillar(
                        index,
                        'desc',
                        e.target.value
                      )
                    }
                    placeholder="Describe why travelers should choose the company"
                    rows={2}
                    style={{ fontWeight: 400 }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal! text-slate-900"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      updateCompany(
                        'pillars',
                        companyInfo.pillars.filter(
                          (_, i) => i !== index
                        )
                      )
                    }
                    className="px-2 text-sm !font-normal text-red-600"
                  >
                    Remove
                  </button>
                </div>
              )
            )}
          </div>

          {/* Accreditations */}
          <label className="block text-xs !font-normal text-slate-600">
            Accreditations (one per line)

            <textarea
              rows={5}
              value={
                companyInfo.accreditationsText ??
                (companyInfo.accreditations || []).join('\n')
              }
              onChange={(e) =>
                updateCompany(
                  'accreditationsText',
                  e.target.value
                )
              }
              className={normalInputClass}
            />
          </label>

        </div>

        {/* Save company content */}
        <button
          disabled={savingCompany}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm !font-normal text-slate-950 disabled:opacity-50"
        >
          {savingCompany
            ? 'Saving…'
            : 'Save Company Content'}
        </button>
      </form>

      {/* Company dropdown links */}
      <div>
        <h2 className="text-xl !font-bold text-slate-900">
          Dropdown links
        </h2>

        <p className="text-sm !font-normal text-slate-500">
          Links point to existing sections and pages.
        </p>
      </div>

      <form
        onSubmit={save}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
      >
        <label className="block text-xs !font-normal text-slate-600">
          Dropdown

          <select
            value={form.menuKey}
            onChange={(e) =>
              setForm({
                ...form,
                menuKey: e.target.value,
              })
            }
            className={normalInputClass}
          >
            <option value="nepalTours">Nepal Tours</option>
            <option value="travelInfo">Travel Info</option>
            <option value="company">Company</option>
          </select>
        </label>

        {field('label', 'English label', 'About Us')}

        {field('href', 'Existing internal path', '/about#why-us')}

        {field('sortOrder', 'Display order', '1')}

        {form.menuKey === 'nepalTours' && (
          <>
            {field('description', 'English description')}

            {field('descriptionNp', 'Nepali description')}
          </>
        )}

        <label className="flex items-center gap-2 text-sm !font-normal text-slate-600">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) =>
              setForm({
                ...form,
                isActive: e.target.checked,
              })
            }
          />

          Show in dropdown
        </label>

        <div className="flex items-center gap-2">
          <button
            disabled={busy}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm !font-normal text-white disabled:opacity-50"
          >
            {form.id ? 'Update link' : 'Add link'}
          </button>

          {form.id && (
            <button
              type="button"
              onClick={() => setForm({ ...emptyItem })}
              className="px-3 py-2 text-sm !font-normal text-slate-600"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Existing dropdown links */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 border-b border-slate-100 p-4 last:border-0"
          >
            <div className="min-w-0">
              <p className="text-[10px] !font-normal uppercase text-amber-700">
                {item.menuKey === 'travelInfo'
                  ? 'Travel Info'
                  : item.menuKey === 'nepalTours'
                    ? 'Nepal Tours'
                    : 'Company'}
              </p>

              <p className="!font-normal text-slate-900">
                {item.label}{' '}
                {item.isActive ? '' : '(hidden)'}
              </p>

              <p className="truncate text-xs !font-normal text-slate-500">
                {item.href} · order {item.sortOrder}
              </p>
            </div>

            <div className="flex shrink-0 gap-3">
              <button
                onClick={() => setForm({ ...item })}
                className="text-sm !font-normal text-blue-700"
              >
                Edit
              </button>

              <button
                onClick={() => remove(item.id)}
                className="text-sm !font-normal text-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

      </div>
    </section>
  );
}
