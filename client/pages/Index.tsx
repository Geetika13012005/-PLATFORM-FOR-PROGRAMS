import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Play, Code, Users, Zap } from "lucide-react";
import Layout from "@/components/layout/Layout";

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Removed auto-redirect to allow viewing landing page
  // useEffect(() => {
  //   if (!loading && user) {
  //     navigate('/dashboard');
  //   }
  // }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Layout>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-normal text-gray-900 mb-6">
            Welcome to
            <span className="text-colab-orange font-medium"> Colaboratory</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
            Colaboratory, or "Colab" for short, is a product from Google Research.
            Colab allows anybody to write and execute arbitrary python code through the browser,
            and is especially well suited to machine learning, data analysis and education.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to={user ? "/dashboard" : "/signup"}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-3">
                <Play className="h-5 w-5 mr-2" />
                {user ? 'Go to notebooks' : 'Start coding now'}
              </Button>
            </Link>
            {!user && (
              <Link to="/login">
                <Button size="lg" variant="outline" className="px-8 py-3 border-gray-300">
                  Sign in to continue
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-24">
          <div className="text-center p-6">
            <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Code className="h-10 w-10 text-colab-orange" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-3">No setup required</h3>
            <p className="text-gray-600 leading-relaxed">
              Get started immediately. No installation, no setup - just open your browser and start coding
              with access to powerful hardware.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="h-10 w-10 text-colab-orange" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-3">Easy sharing</h3>
            <p className="text-gray-600 leading-relaxed">
              Share your work with colleagues, students, or friends with just a few clicks.
              Real-time collaboration makes teamwork seamless.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="bg-orange-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="h-10 w-10 text-colab-orange" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-3">Powerful computing</h3>
            <p className="text-gray-600 leading-relaxed">
              Access GPUs and TPUs for machine learning. Run your models faster with
              accelerated hardware at no cost.
            </p>
          </div>
        </div>

        {/* Use Cases Section */}
        <div className="mt-24 py-16 bg-gray-50 rounded-2xl px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-medium text-gray-900 mb-4">
              Perfect for data science and machine learning
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From data analysis to machine learning model training,
              Colab provides the tools you need to explore and iterate.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">Data Analysis</h4>
              <p className="text-gray-600 text-sm">
                Import, clean, and analyze datasets with pandas, matplotlib, and other popular libraries.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">Machine Learning</h4>
              <p className="text-gray-600 text-sm">
                Build and train models with TensorFlow, PyTorch, and scikit-learn.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">Education</h4>
              <p className="text-gray-600 text-sm">
                Create interactive tutorials and assignments that students can run in their browser.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">Research</h4>
              <p className="text-gray-600 text-sm">
                Share reproducible research with embedded code, data, and visualizations.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-20 py-12">
          <h2 className="text-3xl font-medium text-gray-900 mb-6">
            Ready to get started?
          </h2>
          <Link to={user ? "/dashboard" : "/signup"}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg">
              {user ? 'Go to your notebooks' : 'Create your first notebook'}
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
