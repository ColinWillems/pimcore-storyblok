/**
 * GraphQL queries for the Pimcore asset API.
 * All queries use assetPathVersion: UNVERSIONED_CDN for CDN-ready URLs.
 */

export const GET_ASSET_LISTING = `
  query GetAssetListing($first: Int!, $after: Int!) {
    getAssetListing(
      first: $first,
      after: $after,
      filter: "{\\"type\\": {\\"$not\\": \\"folder\\"}}",
      assetPathVersion: UNVERSIONED_CDN
    ) {
      edges {
        node {
          ... on asset {
            id
            fullpath
            websiteImageArticle: fullpath(thumbnail: "websiteImageArticle")
            image1000px: fullpath(thumbnail: "image1000px")
            galleryThumbnail: fullpath(thumbnail: "galleryThumbnail")
            tags {
              name
            }
          }
        }
      }
    }
  }
`;

export const GET_ASSET = `
  query GetAsset($id: Int!) {
    getAsset(id: $id, assetPathVersion: UNVERSIONED_CDN) {
      ... on asset {
        id
        fullpath
        websiteImageArticle: fullpath(thumbnail: "websiteImageArticle")
        image1000px: fullpath(thumbnail: "image1000px")
        galleryThumbnail: fullpath(thumbnail: "galleryThumbnail")
        tags {
          name
        }
      }
    }
  }
`;
