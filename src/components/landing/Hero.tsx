import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import heroImage from "@/assets/hero-medical.jpg";
import { Calendar, Users, Shield, Clock } from "lucide-react";

const Hero = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Navigation */}
      <nav className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-semibold text-foreground">CASS</span>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-muted-foreground hover:text-primary transition-colors">Features</a>
              <a href="#benefits" className="text-muted-foreground hover:text-primary transition-colors">Benefits</a>
              <ThemeToggle />
              <Button variant="outline" onClick={() => window.location.href = '/auth'}>Login</Button>
              <Button onClick={() => window.location.href = '/auth'}>Get Started</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  Streamline Your
                  <span className="bg-gradient-primary bg-clip-text text-transparent"> Clinic</span>
                  <br />
                  Appointments
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  CASS eliminates scheduling conflicts, reduces no-shows, and enhances patient experience 
                  with our intelligent appointment management system designed for modern clinics.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="shadow-elegant">
                  Schedule Demo
                </Button>
                <Button variant="outline" size="lg">
                  Learn More
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">98%</div>
                  <div className="text-sm text-muted-foreground">Scheduling Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">40%</div>
                  <div className="text-sm text-muted-foreground">Fewer No-Shows</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">60%</div>
                  <div className="text-sm text-muted-foreground">Time Saved</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">500+</div>
                  <div className="text-sm text-muted-foreground">Happy Clinics</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-elegant">
                <img 
                  src={heroImage} 
                  alt="Modern clinic appointment scheduling interface" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent"></div>
              </div>
              
              {/* Floating Cards */}
              <Card className="absolute -top-4 -right-4 p-4 bg-card/90 backdrop-blur-sm shadow-glow">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Live Bookings</div>
                    <div className="text-xs text-muted-foreground">24 today</div>
                  </div>
                </div>
              </Card>

              <Card className="absolute -bottom-4 -left-4 p-4 bg-card/90 backdrop-blur-sm shadow-glow">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Avg. Wait Time</div>
                    <div className="text-xs text-muted-foreground">5 minutes</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Everything Your Clinic Needs
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive appointment management with role-based access and intelligent scheduling
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-8 hover:shadow-elegant transition-all duration-300">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Smart Scheduling</h3>
              <p className="text-muted-foreground">
                AI-powered appointment scheduling that prevents conflicts and optimizes clinic workflow.
              </p>
            </Card>

            <Card className="p-8 hover:shadow-elegant transition-all duration-300">
              <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Role-Based Access</h3>
              <p className="text-muted-foreground">
                Separate dashboards for patients, doctors, and admins with appropriate permissions.
              </p>
            </Card>

            <Card className="p-8 hover:shadow-elegant transition-all duration-300">
              <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center mb-6">
                <Shield className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Secure & Compliant</h3>
              <p className="text-muted-foreground">
                HIPAA-compliant security with encrypted data and secure authentication.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Transform Your Clinic Operations
              </h2>
              <p className="text-xl text-muted-foreground">
                See immediate improvements in efficiency, patient satisfaction, and operational workflow
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">✓</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Eliminate Double Bookings</h4>
                    <p className="text-muted-foreground">Real-time availability checking prevents scheduling conflicts and overbooking.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">✓</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Reduce Administrative Burden</h4>
                    <p className="text-muted-foreground">Automated scheduling workflows save staff time and reduce manual errors.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">✓</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Improve Patient Experience</h4>
                    <p className="text-muted-foreground">Patients can easily book, modify, and track their appointments online.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">✓</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Enhanced Data Security</h4>
                    <p className="text-muted-foreground">Enterprise-grade security keeps patient information safe and compliant.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">✓</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Scalable Solution</h4>
                    <p className="text-muted-foreground">Grows with your practice from single clinic to multi-branch operations.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">✓</span>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Real-Time Analytics</h4>
                    <p className="text-muted-foreground">Track appointment trends, no-show rates, and operational efficiency.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <Card className="p-12 bg-gradient-primary text-white max-w-4xl mx-auto shadow-glow">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Ready to Transform Your Clinic?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join hundreds of clinics using CASS to streamline appointments and improve patient care.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="secondary" size="lg" className="shadow-elegant">
                Start Free Trial
              </Button>
              <Button variant="outline" size="lg" className="text-white border-white hover:bg-white/10">
                Contact Sales
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-semibold">CASS</span>
            </div>
            <p className="text-muted-foreground text-center">
              © 2024 Clinic Appointment Scheduling System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Hero;