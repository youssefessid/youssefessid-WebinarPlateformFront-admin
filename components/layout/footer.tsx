import Link from "next/link"
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, Package } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground w-full">
      <div className="container mx-auto py-12 px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Package className="h-6 w-6" />
              <span className="text-lg font-bold">Webinova</span>
            </div>
            <p className="text-sm text-primary-foreground/80">
              Votre solution complète pour la gestion de webinaires et d'événements en ligne.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <a
                  href="mailto:contact@webinova.com"
                  className="text-sm hover:text-accent transition-colors duration-200"
                >
                  contact@webinova.com
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span className="text-sm">+33 1 23 45 67 89</span>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Suivez-nous</h3>
            <div className="flex space-x-4">
              {[
                { href: "#", icon: Facebook, label: "Facebook" },
                { href: "#", icon: Twitter, label: "Twitter" },
                { href: "#", icon: Instagram, label: "Instagram" },
                { href: "#", icon: Linkedin, label: "LinkedIn" },
              ].map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  className="hover:text-accent transition-colors duration-200"
                  aria-label={`Suivez-nous sur ${social.label}`}
                >
                  <social.icon className="h-6 w-6" />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-primary-foreground/80">
            © {new Date().getFullYear()} Webinova. Tous droits réservés.
          </p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link href="/privacy" className="text-sm hover:text-accent transition-colors duration-200">
              Politique de confidentialité
            </Link>
            <Link href="/terms" className="text-sm hover:text-accent transition-colors duration-200">
              Conditions d'utilisation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

