import { StyleSheet, Dimensions } from 'react-native';
import { colors } from '../../theme/colors';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cloud,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: colors.maroon,
  },
  headerSpacer: {
    width: 26,
  },
  imagePreview: {
    width: '100%',
    height: SCREEN_HEIGHT * 0.35,
    borderRadius: 14,
    backgroundColor: colors.slate,
  },
  imagePreviewWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  filterBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  filterBadgeText: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.maroon,
    marginBottom: 6,
  },
  titleInput: {
    borderWidth: 1.5,
    borderColor: colors.maroon,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.slate,
    backgroundColor: colors.white,
    marginBottom: 18,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.slate + '30',
  },
  tagSelected: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.slate,
  },
  tagTextSelected: {
    color: colors.white,
  },
  descriptionInput: {
    borderWidth: 1.5,
    borderColor: colors.maroon,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.slate,
    backgroundColor: colors.white,
    minHeight: 110,
    marginBottom: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.slate + '15',
  },
  shareButton: {
    backgroundColor: colors.maroon,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareButtonDisabled: {
    opacity: 0.45,
  },
  shareButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default styles;
