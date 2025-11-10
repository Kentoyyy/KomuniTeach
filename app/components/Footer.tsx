'use client';

interface FooterProps {
  handleScrollTo: (sectionId: string) => void;
}

export default function Footer({ handleScrollTo }: FooterProps) {
  const menuItems = [
    { id: 'home', label: 'Home' },
    { id: 'explore-communities', label: 'Communities' },
    { id: 'categories', label: 'Categories' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'testimonials', label: 'Testimonials' },
  ];

  return (
    <footer className="bg-[#111827] text-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <h3 
              className="text-lg font-medium mb-3 tracking-tight"
              style={{ fontFamily: 'var(--font-outfit)' }}
            >
              KomuniTeach
            </h3>
            <p 
              className="text-xs text-gray-400 leading-relaxed font-normal"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Connecting communities through learning, sharing, and growing together.
            </p>
          </div>

          <div>
            <h4 
              className="font-medium mb-3 text-sm"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-gray-400 font-normal">
              {menuItems.map((item) => (
                <li key={item.id} style={{ fontFamily: 'var(--font-nunito)' }}>
                  <button onClick={() => handleScrollTo(item.id)} className="hover:text-white transition-colors">
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 
              className="font-medium mb-3 text-sm"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Contact
            </h4>
            <ul className="space-y-2 text-xs text-gray-400 font-normal">
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Email</a></li>
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
            </ul>
          </div>

          <div>
            <h4 
              className="font-medium mb-3 text-sm"
              style={{ fontFamily: 'var(--font-nunito)' }}
            >
              Legal
            </h4>
            <ul className="space-y-2 text-xs text-gray-400 font-normal">
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li style={{ fontFamily: 'var(--font-nunito)' }}><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        <div 
          className="border-t border-gray-800 pt-8 text-center text-xs text-gray-400 font-normal"
          style={{ fontFamily: 'var(--font-nunito)' }}
        >
          <p>&copy; 2024 KomuniTeach. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
