import jenkins.model.Jenkins
import hudson.security.FullControlOnceLoggedInAuthorizationStrategy
import hudson.security.HudsonPrivateSecurityRealm
import com.cloudbees.plugins.credentials.SystemCredentialsProvider
import com.cloudbees.plugins.credentials.domains.Domain
import org.jenkinsci.plugins.plaincredentials.impl.StringCredentialsImpl
import com.cloudbees.plugins.credentials.impl.UsernamePasswordCredentialsImpl
import hudson.util.Secret

def jenkins = Jenkins.get()
def adminId = System.getenv('JENKINS_ADMIN_ID') ?: 'admin'
def adminPassword = System.getenv('JENKINS_ADMIN_PASSWORD') ?: 'admin123'
def realm = jenkins.getSecurityRealm()
if (!(realm instanceof HudsonPrivateSecurityRealm)) {
  realm = new HudsonPrivateSecurityRealm(false)
  jenkins.setSecurityRealm(realm)
}
if (!realm.getUser(adminId)) realm.createAccount(adminId, adminPassword)
if (!(jenkins.getAuthorizationStrategy() instanceof FullControlOnceLoggedInAuthorizationStrategy)) {
  def strategy = new FullControlOnceLoggedInAuthorizationStrategy()
  strategy.setAllowAnonymousRead(false)
  jenkins.setAuthorizationStrategy(strategy)
}
jenkins.save()

def credentialsStore = jenkins.getExtensionList(SystemCredentialsProvider.class)[0].getStore()
def domain = Domain.global()
def sonarToken = System.getenv('SONAR_TOKEN')
if (sonarToken) {
  credentialsStore.addCredentials(domain, new StringCredentialsImpl(null, 'sonarqube-token', 'SonarQube token for Lab 7', Secret.fromString(sonarToken)))
}
def nexusPassword = System.getenv('NEXUS_PASSWORD')
if (nexusPassword) {
  credentialsStore.addCredentials(domain, new UsernamePasswordCredentialsImpl(null, 'nexus-credentials', 'Nexus publish account', System.getenv('NEXUS_USERNAME') ?: 'admin', nexusPassword))
}
println('Lab 7 Jenkins initialization completed.')
