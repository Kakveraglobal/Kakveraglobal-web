import React from 'react';
import { Truck, ArrowRight, CheckCircle, Globe, Users, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

const OurBrands = () => {
  return (
    <div>
      <section className="relative bg-gradient-to-r from-blue-800 to-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">Our Brands</h1>
            <p className="text-xl lg:text-2xl text-blue-100 max-w-3xl mx-auto">
              Products and services from Kakvera Global Services — built on our import,
              logistics, and delivery expertise
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Globe className="h-8 w-8 text-blue-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Global Sourcing</h3>
              <p className="text-gray-600">
                Our brands leverage Kakvera’s extensive supplier and trade network
              </p>
            </div>
            <div>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Package className="h-8 w-8 text-blue-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Quality Assured</h3>
              <p className="text-gray-600">
                Every service and delivery goes through careful ops review
              </p>
            </div>
            <div>
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Users className="h-8 w-8 text-green-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Customer First</h3>
              <p className="text-gray-600">
                Dedicated support across Kakvera services in Nigeria
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="relative h-96 rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-blue-800 via-blue-600 to-amber-400">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Truck className="h-32 w-32 text-white opacity-30" />
                </div>
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-200">
                    KGS
                  </p>
                  <p className="mt-1 text-4xl font-bold text-white">Veygo</p>
                  <p className="mt-2 text-blue-100">Rider app for deliveries across Nigeria</p>
                </div>
              </div>
            </div>

            <div>
              <div className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">
                Delivery Platform
              </div>

              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">KGS Veygo</h2>

              <p className="text-xl text-gray-600 mb-4 font-medium">
                The Kakvera rider app for pickup, drop-off, and delivery tracking
              </p>

              <div className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm mb-6">
                Logistics · Nigeria
              </div>

              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Veygo helps Kakvera riders claim jobs, update delivery status, and share payout
                details — while ops create orders, approve riders, and confirm claims from one place.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                {[
                  'Open job claiming for approved riders',
                  'Pickup and delivery status updates',
                  'ID verification and admin approval',
                  'Bank details for manual payouts',
                  'Works on phone as a web app (PWA)',
                  'Admin tools for orders and riders',
                ].map((feature) => (
                  <div key={feature} className="flex items-start space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <Link
                to="/app"
                className="inline-flex items-center px-8 py-4 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Open KGS Veygo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-blue-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Want to Partner With Us?
          </h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            If you’re a retailer or logistics partner looking to collaborate with Kakvera’s network,
            we’d love to hear from you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="inline-flex items-center px-8 py-4 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-800 transition-colors duration-200"
            >
              Become a Partner
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center px-8 py-4 border-2 border-blue-700 text-blue-700 font-semibold rounded-lg hover:bg-blue-700 hover:text-white transition-all duration-300"
            >
              Our Services
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 bg-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to move with Veygo?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Riders and ops can sign in now on the Kakvera website — no separate app install required.
          </p>
          <Link
            to="/app"
            className="inline-flex items-center px-8 py-4 bg-yellow-500 text-gray-900 font-semibold rounded-lg hover:bg-yellow-400 transition-all duration-300 transform hover:scale-105"
          >
            Launch KGS Veygo
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default OurBrands;
