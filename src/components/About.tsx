import { profile } from '../data';

export function About() {
  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-8 text-center">
            關於我
          </h2>
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-700 text-lg leading-relaxed">
              {profile.bio}
            </p>
            <p className="text-gray-600 mt-4">
              <span className="font-semibold">所在地：</span>{profile.location}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
