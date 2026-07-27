<template>
  <q-page class="q-pa-md">
    <!-- Loading State -->
    <div v-if="loading" class="text-center q-py-lg">
      <q-spinner color="primary" size="50px" />
      <p class="text-grey-7 q-mt-md">Loading user profile...</p>
    </div>

    <!-- User Not Found -->
    <div v-else-if="!user" class="text-center q-py-lg">
      <q-icon name="person_off" size="64px" color="grey-5" />
      <p class="text-grey-7 q-mt-md">User not found</p>
      <q-btn
        label="Back to Search"
        color="primary"
        @click="$router.back()"
        class="q-mt-md"
      />
    </div>

    <!-- User Profile -->
    <div v-else>
      <!-- Profile Header -->
      <div class="profile-header q-mb-lg">
        <div class="row items-end q-mb-md">
          <div class="col">
            <q-avatar
              :src="user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id"
              size="120px"
              class="q-mb-md"
            />
            <div>
              <h4 class="q-my-none">{{ user.displayName || 'Anonymous' }}</h4>
              <p class="text-grey-7 q-my-none">@{{ user.username || user.id.substring(0, 8) }}</p>
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              v-if="!isOwnProfile"
              :label="isFollowing ? 'Following' : 'Follow'"
              :color="isFollowing ? 'grey-3' : 'primary'"
              :text-color="isFollowing ? 'dark' : 'white'"
              size="lg"
              @click="toggleFollow"
              :loading="isFollowLoading"
            />
            <q-btn
              v-else
              label="Edit Profile"
              color="primary"
              outline
              size="lg"
              @click="showEditDialog = true"
            />
          </div>
        </div>

        <!-- Bio -->
        <p v-if="user.bio" class="text-body1 q-my-md">{{ user.bio }}</p>

        <!-- Stats -->
        <div class="row q-gutter-lg q-my-lg">
          <div class="stat-box">
            <div class="text-h6 text-primary">{{ user.qweetCount || 0 }}</div>
            <div class="text-caption text-grey-7">Qweets</div>
          </div>
          <div class="stat-box">
            <div class="text-h6 text-info">{{ user.followerCount || 0 }}</div>
            <div class="text-caption text-grey-7">Followers</div>
          </div>
          <div class="stat-box">
            <div class="text-h6 text-warning">{{ user.followingCount || 0 }}</div>
            <div class="text-caption text-grey-7">Following</div>
          </div>
          <div class="stat-box">
            <div class="text-h6 text-positive">{{ user.likeCount || 0 }}</div>
            <div class="text-caption text-grey-7">Likes Received</div>
          </div>
        </div>

        <!-- Join Date -->
        <p class="text-caption text-grey-7">
          📅 Joined {{ formatDate(user.createdAt) }}
        </p>
      </div>

      <!-- Tabs for Followers/Following -->
      <q-tabs
        v-model="activeTab"
        dense
        class="text-grey-7 q-mb-lg"
        indicator-color="primary"
      >
        <q-tab name="followers" label="Followers" />
        <q-tab name="following" label="Following" />
      </q-tabs>

      <!-- Followers List -->
      <q-tab-panels v-model="activeTab" animated>
        <q-tab-panel name="followers">
          <div v-if="followers.length === 0" class="text-center q-py-lg">
            <q-icon name="people" size="48px" color="grey-5" />
            <p class="text-grey-7 q-mt-md">No followers yet</p>
          </div>
          <div v-else class="row q-col-gutter-md">
            <div
              v-for="follower in followers"
              :key="follower.id"
              class="col-12 col-sm-6 col-md-4"
            >
              <user-card :user="follower" @user-updated="loadFollowers" />
            </div>
          </div>
        </q-tab-panel>

        <!-- Following List -->
        <q-tab-panel name="following">
          <div v-if="following.length === 0" class="text-center q-py-lg">
            <q-icon name="person_add" size="48px" color="grey-5" />
            <p class="text-grey-7 q-mt-md">Not following anyone yet</p>
          </div>
          <div v-else class="row q-col-gutter-md">
            <div
              v-for="followedUser in following"
              :key="followedUser.id"
              class="col-12 col-sm-6 col-md-4"
            >
              <user-card :user="followedUser" @user-updated="loadFollowing" />
            </div>
          </div>
        </q-tab-panel>
      </q-tab-panels>

      <!-- Edit Profile Dialog -->
      <q-dialog v-model="showEditDialog">
        <q-card style="min-width: 400px">
          <q-card-section class="row items-center q-pb-none">
            <div class="text-h6">Edit Profile</div>
            <q-space />
            <q-btn icon="close" flat round dense v-close-popup />
          </q-card-section>

          <q-card-section>
            <q-input
              v-model="editForm.displayName"
              label="Display Name"
              outlined
              dense
              class="q-mb-md"
              maxlength="50"
            />
            <q-input
              v-model="editForm.bio"
              label="Bio"
              outlined
              dense
              type="textarea"
              rows="3"
              maxlength="160"
              counter
              class="q-mb-md"
            />
          </q-card-section>

          <q-card-actions align="right">
            <q-btn label="Cancel" color="grey-7" v-close-popup />
            <q-btn
              label="Save"
              color="primary"
              @click="saveProfile"
              :loading="isSaving"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </q-page>
</template>

<script>
import { db, auth } from 'boot/firebase'
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import UserCard from 'components/UserCard.vue'

export default {
  name: 'PageUserProfile',
  components: {
    UserCard
  },
  data() {
    return {
      user: null,
      followers: [],
      following: [],
      loading: true,
      isFollowing: false,
      isFollowLoading: false,
      activeTab: 'followers',
      showEditDialog: false,
      isSaving: false,
      editForm: {
        displayName: '',
        bio: ''
      }
    }
  },
  computed: {
    isOwnProfile() {
      return auth.currentUser && auth.currentUser.uid === this.$route.params.userId
    }
  },
  mounted() {
    this.loadUserProfile()
  },
  methods: {
    async loadUserProfile() {
      this.loading = true
      try {
        const userId = this.$route.params.userId
        const userDoc = await getDoc(doc(db, 'users', userId))

        if (userDoc.exists()) {
          this.user = {
            id: userDoc.id,
            ...userDoc.data()
          }
          this.editForm.displayName = this.user.displayName || ''
          this.editForm.bio = this.user.bio || ''
          
          await this.loadFollowers()
          await this.loadFollowing()
          await this.checkFollowStatus()
        }
      } catch (error) {
        console.error('Error loading user profile:', error)
        this.$q.notify({
          type: 'negative',
          message: 'Error loading user profile',
          position: 'top'
        })
      } finally {
        this.loading = false
      }
    },

    async loadFollowers() {
      try {
        const followerIds = this.user.followers || []
        this.followers = []

        for (const followerId of followerIds) {
          const followerDoc = await getDoc(doc(db, 'users', followerId))
          if (followerDoc.exists()) {
            this.followers.push({
              id: followerDoc.id,
              ...followerDoc.data()
            })
          }
        }
      } catch (error) {
        console.error('Error loading followers:', error)
      }
    },

    async loadFollowing() {
      try {
        const followingIds = this.user.following || []
        this.following = []

        for (const followingId of followingIds) {
          const followingDoc = await getDoc(doc(db, 'users', followingId))
          if (followingDoc.exists()) {
            this.following.push({
              id: followingDoc.id,
              ...followingDoc.data()
            })
          }
        }
      } catch (error) {
        console.error('Error loading following:', error)
      }
    },

    async checkFollowStatus() {
      if (!auth.currentUser || this.isOwnProfile) return

      try {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid))
        if (userDoc.exists()) {
          const following = userDoc.data().following || []
          this.isFollowing = following.includes(this.user.id)
        }
      } catch (error) {
        console.error('Error checking follow status:', error)
      }
    },

    async toggleFollow() {
      if (!auth.currentUser) {
        this.$q.notify({
          type: 'warning',
          message: 'Please log in to follow users',
          position: 'top'
        })
        return
      }

      this.isFollowLoading = true

      try {
        const currentUserRef = doc(db, 'users', auth.currentUser.uid)
        const targetUserRef = doc(db, 'users', this.user.id)

        if (this.isFollowing) {
          // Unfollow
          await updateDoc(currentUserRef, {
            following: arrayRemove(this.user.id)
          })
          await updateDoc(targetUserRef, {
            followers: arrayRemove(auth.currentUser.uid)
          })
          this.isFollowing = false
          this.$q.notify({
            type: 'info',
            message: `Unfollowed @${this.user.username}`,
            position: 'top'
          })
        } else {
          // Follow
          await updateDoc(currentUserRef, {
            following: arrayUnion(this.user.id)
          })
          await updateDoc(targetUserRef, {
            followers: arrayUnion(auth.currentUser.uid)
          })
          this.isFollowing = true
          this.$q.notify({
            type: 'positive',
            message: `Following @${this.user.username}`,
            position: 'top'
          })
        }

        await this.loadFollowers()
        await this.loadFollowing()
      } catch (error) {
        console.error('Error toggling follow:', error)
        this.$q.notify({
          type: 'negative',
          message: 'Error updating follow status',
          position: 'top'
        })
      } finally {
        this.isFollowLoading = false
      }
    },

    async saveProfile() {
      if (!auth.currentUser) return

      this.isSaving = true

      try {
        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
          displayName: this.editForm.displayName,
          bio: this.editForm.bio
        })

        this.user.displayName = this.editForm.displayName
        this.user.bio = this.editForm.bio
        this.showEditDialog = false

        this.$q.notify({
          type: 'positive',
          message: 'Profile updated successfully',
          position: 'top'
        })
      } catch (error) {
        console.error('Error saving profile:', error)
        this.$q.notify({
          type: 'negative',
          message: 'Error saving profile',
          position: 'top'
        })
      } finally {
        this.isSaving = false
      }
    },

    formatDate(timestamp) {
      if (!timestamp) return 'Unknown'
      const date = new Date(timestamp)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short'
      })
    }
  }
}
</script>

<style scoped lang="scss">
.profile-header {
  border-bottom: 1px solid $grey-3;
  padding-bottom: 1.5rem;
}

.stat-box {
  text-align: center;
  padding: 1rem;
  border-radius: 8px;
  background: $grey-2;
}
</style>
