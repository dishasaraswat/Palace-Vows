import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import EnquiryForm from '../components/EnquiryForm';

export default function VendorDetail() {
  const { slug } = useParams();
  const [vendor, setVendor] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/vendors/slug/${slug}`)
      .then((r) => setVendor(r.data))
      .catch(() => setError('Vendor not found'));
  }, [slug]);

  if (error) return <div className="p-10"><EmptyState title={error} /></div>;
  if (!vendor) return <Spinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>{vendor.name} · Colors Events</title>
      </Helmet>
      <p className="text-xs uppercase tracking-widest text-gold">{vendor.city}</p>
      <h1 className="font-playfair text-4xl text-maroon">{vendor.name}</h1>
      <p className="mt-2 text-maroon">From ₹{Number(vendor.startingPrice).toLocaleString('en-IN')}</p>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {(vendor.images || []).map((img, i) => (
          <LazyImage key={i} src={img.url} alt="" className="h-56 w-full rounded-2xl object-cover" />
        ))}
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <p className="leading-relaxed text-wine/80">{vendor.description}</p>
        <EnquiryForm kind="vendor" targetId={vendor._id} targetName={vendor.name} />
      </div>
    </div>
  );
}
