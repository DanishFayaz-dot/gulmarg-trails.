const SUPABASE_URL = "https://evvknoqsicmjdbpaemis.supabase.co";
const SUPABASE_KEY = "sb_publishable_H1GUh1TEvfML8UREYj7jPw_EwiWUWSp";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => mainNav.classList.remove('open')));
document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('enquiryForm').addEventListener('submit', async function(event) {
  event.preventDefault();

  const data = new FormData(this);

  const enquiry = {
    customer_name: data.get('name'),
    customer_phone: data.get('phone'),
    travel_date: data.get('date') || null,
    number_of_guests: data.get('travellers') || 'Not specified',
    service_type: data.get('interest'),
    message: data.get('message') || 'No additional preferences'
  };

  document.getElementById('formStatus').textContent = 'Saving your enquiry...';

  const { error } = await supabaseClient
    .from('enquiries')
    .insert([enquiry]);

  if (error) {
    document.getElementById('formStatus').textContent =
      'Could not save enquiry: ' + error.message;
    return;
  }

  const lines = [
    'Hello Gulmarg Trails! I would like to enquire about a trip.',
    `Name: ${enquiry.customer_name}`,
    `Phone: ${enquiry.customer_phone}`,
    `Arrival date: ${enquiry.travel_date || 'Not decided'}`,
    `Travellers: ${enquiry.number_of_guests}`,
    `Interested in: ${enquiry.service_type}`,
    `Preferences: ${enquiry.message}`
  ];

  const url = 'https://wa.me/917051670197?text=' +
    encodeURIComponent(lines.join('\n'));

  document.getElementById('formStatus').textContent =
  'Enquiry saved! Opening WhatsApp...';

window.location.href = url;
  
});

const reviewForm = document.getElementById('reviewForm');
const reviewStatus = document.getElementById('reviewStatus');
const reviewsList = document.getElementById('reviewsList');

async function loadApprovedReviews() {
  const { data, error } = await supabaseClient
    .from('reviews')
    .select('customer_name, rating, review, created_at')
    .eq('approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    reviewsList.textContent = 'Reviews unavailable.';
    return;
  }

  reviewsList.innerHTML = '';

  if (!data || data.length === 0) {
    reviewsList.textContent = 'No approved reviews yet.';
    return;
  }

  data.forEach(item => {
    const card = document.createElement('article');

    const name = document.createElement('h3');
    name.textContent = item.customer_name;

    const stars = document.createElement('p');
    stars.textContent = '★'.repeat(item.rating) +
      '☆'.repeat(5 - item.rating);

    const body = document.createElement('p');
    body.textContent = item.review;

    card.append(name, stars, body);
    reviewsList.append(card);
  });
}

reviewForm.addEventListener('submit', async function(e) {
  e.preventDefault();

  reviewStatus.textContent = 'Submitting review...';

  const customer_name =
    document.getElementById('reviewName').value.trim();

  const rating =
    Number(document.getElementById('reviewRating').value);

  const review =
    document.getElementById('reviewText').value.trim();

  const { error } = await supabaseClient
    .from('reviews')
    .insert([{ customer_name, rating, review }]);

  if (error) {
    reviewStatus.textContent = 'Submission failed: ' + error.message;
    return;
  }

  reviewForm.reset();

  reviewStatus.textContent =
    'Thank you! Your review will appear after approval.';

});

loadApprovedReviews();